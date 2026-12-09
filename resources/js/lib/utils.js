export const asset = (path) => {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return '/' + String(path).replace(/^\/+/, '');
};

export const formatPrice = (value, symbol = 'Rs') => {
    const number = Number(value ?? 0);
    return `${symbol} ${number.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })}`;
};
