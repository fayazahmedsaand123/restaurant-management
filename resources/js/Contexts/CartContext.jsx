import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

const CartContext = createContext(null);

const STORAGE_KEY = 'saffron-house-cart';

export function CartProvider({ children }) {
    const [items, setItems] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        } catch {
            return [];
        }
    });
    const [toast, setToast] = useState(null);
    const timer = useRef(null);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }, [items]);

    const notify = useCallback((message) => {
        setToast(message);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setToast(null), 2500);
    }, []);

    const addItem = useCallback(
        (dish) => {
            setItems((prev) => {
                const existing = prev.find((item) => item.id === dish.id);
                if (existing) {
                    return prev.map((item) =>
                        item.id === dish.id ? { ...item, qty: item.qty + 1 } : item,
                    );
                }
                return [
                    ...prev,
                    {
                        id: dish.id,
                        slug: dish.slug,
                        name: dish.name,
                        price: Number(dish.discount_price ?? dish.price),
                        image: dish.image,
                        qty: 1,
                    },
                ];
            });
            notify(`${dish.name} added to cart`);
        },
        [notify],
    );

    const removeItem = useCallback((id) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const updateQty = useCallback((id, qty) => {
        const nextQty = Math.max(1, Number(qty) || 1);
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, qty: nextQty } : item)),
        );
    }, []);

    const increment = useCallback((id) => {
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item)),
        );
    }, []);

    const decrement = useCallback((id) => {
        setItems((prev) =>
            prev.flatMap((item) => {
                if (item.id !== id) return [item];
                return item.qty <= 1 ? [] : [{ ...item, qty: item.qty - 1 }];
            }),
        );
    }, []);

    const clear = useCallback(() => setItems([]), []);

    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

    return (
        <CartContext.Provider
            value={{
                items,
                addItem,
                removeItem,
                updateQty,
                increment,
                decrement,
                clear,
                count,
                total,
            }}
        >
            {children}
            {toast && (
                <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl bg-charcoal px-5 py-3 text-sm font-medium text-cream shadow-xl">
                    <CheckCircle2 size={18} className="text-gold" />
                    {toast}
                </div>
            )}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
