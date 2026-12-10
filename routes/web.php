<?php

use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Admin\ExpenseCategoryController as AdminExpenseCategoryController;
use App\Http\Controllers\Admin\ExpenseController as AdminExpenseController;
use App\Http\Controllers\Admin\GalleryImageController as AdminGalleryImageController;
use App\Http\Controllers\Admin\IngredientController as AdminIngredientController;
use App\Http\Controllers\Admin\MenuItemController as AdminMenuItemController;
use App\Http\Controllers\Admin\OfferController as AdminOfferController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\PurchaseController as AdminPurchaseController;
use App\Http\Controllers\Admin\ReportsController as AdminReportsController;
use App\Http\Controllers\Admin\ReservationController as AdminReservationController;
use App\Http\Controllers\Admin\RestaurantTableController as AdminRestaurantTableController;
use App\Http\Controllers\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Admin\SettingsController as AdminSettingsController;
use App\Http\Controllers\Admin\Staff\AttendanceController as AdminAttendanceController;
use App\Http\Controllers\Admin\Staff\SalaryController as AdminSalaryController;
use App\Http\Controllers\Admin\Staff\StaffController as AdminStaffController;
use App\Http\Controllers\Admin\StockMovementController as AdminStockMovementController;
use App\Http\Controllers\Admin\SupplierController as AdminSupplierController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FamilyOrderController;
use App\Http\Controllers\GalleryController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\OrderShareController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReservationController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::get('menu', [MenuController::class, 'index'])->name('menu.index');
Route::get('menu/{menuItem:slug}', [MenuController::class, 'show'])->name('menu.show');

Route::get('gallery', [GalleryController::class, 'index'])->name('gallery.index');

Route::get('cart', [CartController::class, 'index'])->name('cart.index');
Route::get('checkout', [CheckoutController::class, 'create'])->name('checkout.index');
Route::post('checkout', [CheckoutController::class, 'store'])->name('checkout.store');
Route::get('order/{order:order_number}', [OrderController::class, 'show'])->name('order.show');
Route::post('order/{order:order_number}/email', [OrderShareController::class, 'storePublic'])
    ->middleware('throttle:10,1')
    ->name('order.email');

Route::get('family-orders', [FamilyOrderController::class, 'create'])->name('family-orders.create');
Route::post('family-orders', [FamilyOrderController::class, 'store'])->name('family-orders.store');
Route::get('family-orders/{token}', [FamilyOrderController::class, 'show'])->name('family-orders.show');
Route::post('family-orders/{token}/items', [FamilyOrderController::class, 'addItem'])->name('family-orders.items.store');
Route::delete('family-orders/{token}/items/{item}', [FamilyOrderController::class, 'removeItem'])->name('family-orders.items.destroy');
Route::post('family-orders/{token}/invite', [FamilyOrderController::class, 'invite'])->name('family-orders.invite');
Route::post('family-orders/{token}/checkout', [FamilyOrderController::class, 'checkout'])->name('family-orders.checkout');

Route::post('reservations', [ReservationController::class, 'store'])->name('reservations.store');
Route::post('contact', [ContactController::class, 'store'])->name('contact.store');

Route::middleware('guest')->group(function () {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);

    Route::get('forgot-password', [PasswordResetLinkController::class, 'create'])->name('password.request');
    Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])->name('password.email');

    Route::get('reset-password/{token}', [NewPasswordController::class, 'create'])->name('password.reset');
    Route::post('reset-password', [NewPasswordController::class, 'store'])->name('password.store');
});

Route::middleware('auth')->group(function () {
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    Route::get('dashboard', [DashboardController::class, 'index'])
        ->middleware('permission:view dashboard')
        ->name('dashboard');

    Route::get('profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('orders', [AdminOrderController::class, 'index'])
            ->middleware('permission:view orders')
            ->name('orders.index');
        Route::get('orders/{order}', [AdminOrderController::class, 'show'])
            ->middleware('permission:view orders')
            ->name('orders.show');
        Route::patch('orders/{order}/status', [AdminOrderController::class, 'updateStatus'])
            ->middleware('permission:manage orders')
            ->name('orders.status');
        Route::patch('orders/{order}/payment', [AdminOrderController::class, 'updatePayment'])
            ->middleware('permission:manage orders')
            ->name('orders.payment');
        Route::post('orders/{order}/email', [OrderShareController::class, 'storeAdmin'])
            ->middleware('permission:manage orders')
            ->name('orders.email');

        Route::middleware('permission:manage menu')->group(function () {
            Route::get('categories', [AdminCategoryController::class, 'index'])->name('categories.index');
            Route::post('categories', [AdminCategoryController::class, 'store'])->name('categories.store');
            Route::post('categories/{category}', [AdminCategoryController::class, 'update'])->name('categories.update');
            Route::delete('categories/{category}', [AdminCategoryController::class, 'destroy'])->name('categories.destroy');

            Route::get('menu-items', [AdminMenuItemController::class, 'index'])->name('menu-items.index');
            Route::get('menu-items/create', [AdminMenuItemController::class, 'create'])->name('menu-items.create');
            Route::post('menu-items', [AdminMenuItemController::class, 'store'])->name('menu-items.store');
            Route::get('menu-items/{menuItem}/edit', [AdminMenuItemController::class, 'edit'])->name('menu-items.edit');
            Route::post('menu-items/{menuItem}', [AdminMenuItemController::class, 'update'])->name('menu-items.update');
            Route::delete('menu-items/{menuItem}', [AdminMenuItemController::class, 'destroy'])->name('menu-items.destroy');
            Route::patch('menu-items/{menuItem}/availability', [AdminMenuItemController::class, 'toggleAvailability'])->name('menu-items.availability');
            Route::patch('menu-items/{menuItem}/featured', [AdminMenuItemController::class, 'toggleFeatured'])->name('menu-items.featured');
        });

        Route::middleware('permission:manage reservations')->group(function () {
            Route::get('reservations', [AdminReservationController::class, 'index'])->name('reservations.index');
            Route::patch('reservations/{reservation}/status', [AdminReservationController::class, 'updateStatus'])->name('reservations.status');
            Route::patch('reservations/{reservation}/table', [AdminReservationController::class, 'assignTable'])->name('reservations.table');
            Route::delete('reservations/{reservation}', [AdminReservationController::class, 'destroy'])->name('reservations.destroy');
        });

        Route::middleware('permission:manage tables')->group(function () {
            Route::get('tables', [AdminRestaurantTableController::class, 'index'])->name('tables.index');
            Route::post('tables', [AdminRestaurantTableController::class, 'store'])->name('tables.store');
            Route::post('tables/{table}', [AdminRestaurantTableController::class, 'update'])->name('tables.update');
            Route::patch('tables/{table}/status', [AdminRestaurantTableController::class, 'updateStatus'])->name('tables.status');
            Route::delete('tables/{table}', [AdminRestaurantTableController::class, 'destroy'])->name('tables.destroy');
        });

        Route::middleware('permission:manage staff')->prefix('staff')->name('staff.')->group(function () {
            Route::get('attendance', [AdminAttendanceController::class, 'index'])->name('attendance.index');
            Route::post('attendance', [AdminAttendanceController::class, 'store'])->name('attendance.store');
            Route::delete('attendance/{attendance}', [AdminAttendanceController::class, 'destroy'])->name('attendance.destroy');

            Route::get('salaries', [AdminSalaryController::class, 'index'])->name('salaries.index');
            Route::post('salaries/generate', [AdminSalaryController::class, 'generate'])->name('salaries.generate');
            Route::post('salaries/{salary}', [AdminSalaryController::class, 'update'])->name('salaries.update');
            Route::delete('salaries/{salary}', [AdminSalaryController::class, 'destroy'])->name('salaries.destroy');

            Route::get('/', [AdminStaffController::class, 'index'])->name('index');
            Route::post('/', [AdminStaffController::class, 'store'])->name('store');
            Route::post('{staff}', [AdminStaffController::class, 'update'])->name('update');
            Route::patch('{staff}/status', [AdminStaffController::class, 'updateStatus'])->name('status');
            Route::delete('{staff}', [AdminStaffController::class, 'destroy'])->name('destroy');
        });

        Route::get('inventory/movements', [AdminStockMovementController::class, 'index'])
            ->middleware('permission:view inventory')
            ->name('inventory.movements.index');

        Route::middleware('permission:manage inventory')->group(function () {
            Route::get('inventory/ingredients', [AdminIngredientController::class, 'index'])->name('inventory.ingredients.index');
            Route::get('inventory/ingredients/create', [AdminIngredientController::class, 'create'])->name('inventory.ingredients.create');
            Route::post('inventory/ingredients', [AdminIngredientController::class, 'store'])->name('inventory.ingredients.store');
            Route::get('inventory/ingredients/{ingredient}/edit', [AdminIngredientController::class, 'edit'])->name('inventory.ingredients.edit');
            Route::post('inventory/ingredients/{ingredient}', [AdminIngredientController::class, 'update'])->name('inventory.ingredients.update');
            Route::delete('inventory/ingredients/{ingredient}', [AdminIngredientController::class, 'destroy'])->name('inventory.ingredients.destroy');
            Route::post('inventory/ingredients/{ingredient}/stock', [AdminIngredientController::class, 'recordStock'])->name('inventory.ingredients.stock');
        });

        Route::middleware('permission:manage suppliers')->group(function () {
            Route::get('suppliers', [AdminSupplierController::class, 'index'])->name('suppliers.index');
            Route::post('suppliers', [AdminSupplierController::class, 'store'])->name('suppliers.store');
            Route::post('suppliers/{supplier}', [AdminSupplierController::class, 'update'])->name('suppliers.update');
            Route::delete('suppliers/{supplier}', [AdminSupplierController::class, 'destroy'])->name('suppliers.destroy');
        });

        Route::middleware('permission:manage purchases')->group(function () {
            Route::get('purchases', [AdminPurchaseController::class, 'index'])->name('purchases.index');
            Route::get('purchases/create', [AdminPurchaseController::class, 'create'])->name('purchases.create');
            Route::post('purchases', [AdminPurchaseController::class, 'store'])->name('purchases.store');
            Route::get('purchases/{purchase}', [AdminPurchaseController::class, 'show'])->name('purchases.show');
            Route::post('purchases/{purchase}/receive', [AdminPurchaseController::class, 'receive'])->name('purchases.receive');
            Route::post('purchases/{purchase}/cancel', [AdminPurchaseController::class, 'cancel'])->name('purchases.cancel');
            Route::post('purchases/{purchase}/payment', [AdminPurchaseController::class, 'updatePayment'])->name('purchases.payment');
            Route::delete('purchases/{purchase}', [AdminPurchaseController::class, 'destroy'])->name('purchases.destroy');
        });

        Route::middleware('permission:manage expenses')->group(function () {
            Route::get('expenses', [AdminExpenseController::class, 'index'])->name('expenses.index');
            Route::get('expenses/create', [AdminExpenseController::class, 'create'])->name('expenses.create');
            Route::post('expenses', [AdminExpenseController::class, 'store'])->name('expenses.store');
            Route::get('expenses/{expense}/edit', [AdminExpenseController::class, 'edit'])->name('expenses.edit');
            Route::post('expenses/{expense}', [AdminExpenseController::class, 'update'])->name('expenses.update');
            Route::delete('expenses/{expense}', [AdminExpenseController::class, 'destroy'])->name('expenses.destroy');

            Route::post('expense-categories', [AdminExpenseCategoryController::class, 'store'])->name('expense-categories.store');
            Route::post('expense-categories/{category}', [AdminExpenseCategoryController::class, 'update'])->name('expense-categories.update');
            Route::delete('expense-categories/{category}', [AdminExpenseCategoryController::class, 'destroy'])->name('expense-categories.destroy');
        });

        Route::get('reports', [AdminReportsController::class, 'index'])
            ->middleware('permission:view reports')
            ->name('reports.index');

        Route::middleware('permission:manage customers')->group(function () {
            Route::get('customers', [AdminCustomerController::class, 'index'])->name('customers.index');
            Route::post('customers', [AdminCustomerController::class, 'store'])->name('customers.store');
            Route::get('customers/{customer}', [AdminCustomerController::class, 'show'])->name('customers.show');
            Route::post('customers/{customer}', [AdminCustomerController::class, 'update'])->name('customers.update');
            Route::delete('customers/{customer}', [AdminCustomerController::class, 'destroy'])->name('customers.destroy');
        });

        Route::middleware('permission:manage reviews')->group(function () {
            Route::get('reviews', [AdminReviewController::class, 'index'])->name('reviews.index');
            Route::patch('reviews/{review}/status', [AdminReviewController::class, 'updateStatus'])->name('reviews.status');
            Route::delete('reviews/{review}', [AdminReviewController::class, 'destroy'])->name('reviews.destroy');
        });

        Route::middleware('permission:manage offers')->prefix('offers')->name('offers.')->group(function () {
            Route::get('/', [AdminOfferController::class, 'index'])->name('index');
            Route::post('/', [AdminOfferController::class, 'store'])->name('store');
            Route::post('{offer}', [AdminOfferController::class, 'update'])->name('update');
            Route::patch('{offer}/status', [AdminOfferController::class, 'updateStatus'])->name('status');
            Route::delete('{offer}', [AdminOfferController::class, 'destroy'])->name('destroy');
        });

        Route::middleware('permission:manage gallery')->prefix('gallery')->name('gallery.')->group(function () {
            Route::get('/', [AdminGalleryImageController::class, 'index'])->name('index');
            Route::post('/', [AdminGalleryImageController::class, 'store'])->name('store');
            Route::post('{galleryImage}', [AdminGalleryImageController::class, 'update'])->name('update');
            Route::patch('{galleryImage}/status', [AdminGalleryImageController::class, 'updateStatus'])->name('status');
            Route::delete('{galleryImage}', [AdminGalleryImageController::class, 'destroy'])->name('destroy');
        });

        Route::middleware('permission:manage settings')->group(function () {
            Route::get('settings', [AdminSettingsController::class, 'index'])->name('settings.index');
            Route::post('settings', [AdminSettingsController::class, 'update'])->name('settings.update');
        });

        Route::middleware('permission:manage users')->group(function () {
            Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
            Route::post('users', [AdminUserController::class, 'store'])->name('users.store');
            Route::patch('users/{user}', [AdminUserController::class, 'update'])->name('users.update');
            Route::delete('users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');
        });
    });
});
