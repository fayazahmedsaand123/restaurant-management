# Restaurant Management System

A premium, full-stack restaurant management platform built with **Laravel 12 + Inertia.js + React 19 + Tailwind CSS**.

It combines a customer-facing restaurant website with a professional admin management panel.

## Tech Stack

- **Backend:** Laravel 12, PHP 8.2+
- **Frontend:** React 19, Inertia.js, Tailwind CSS, Vite
- **Charts:** Recharts
- **Icons:** Lucide React
- **Database:** MySQL

## Color System

| Token | Hex | Usage |
|-------|-----|-------|
| Cream | `#FAF7F0` | Page background |
| Charcoal | `#202020` | Text / sidebar |
| Brand Red | `#B83A32` | Primary accent |
| Gold | `#C9A45C` | Secondary accent |

## Requirements

- PHP 8.2+
- Composer 2.x
- Node.js 20+ and npm
- MySQL 8+

## Installation

```bash
# 1. Install PHP dependencies
composer install

# 2. Install JS dependencies
npm install

# 3. Configure environment
copy .env.example .env
php artisan key:generate

# 4. Create the MySQL database, then run migrations
php artisan migrate

# 5. Build or run the frontend
npm run dev      # development
npm run build    # production

# 6. Serve the application
php artisan serve
```

Default database name: `restaurant_management` (see `.env`).

## Project Structure

```
app/Http/Middleware/HandleInertiaRequests.php   # Shared Inertia props
resources/js/app.jsx                            # Inertia + React bootstrap
resources/js/Pages/                             # Inertia page components
resources/views/app.blade.php                   # Root HTML shell
routes/web.php                                  # Web routes
```

## Development Roadmap

- [x] **Phase 1** — Project setup (Laravel 12, Inertia, React, Tailwind, MySQL)
- [ ] Phase 2 — Database architecture and migrations
- [ ] Phase 3 — Authentication and role permissions
- [ ] Phase 4 — Premium public restaurant homepage
- [ ] Phase 5 — Gallery and menu pages
- [ ] Phase 6 — Admin dashboard and layouts
- [ ] Phase 7+ — Menu, reservations, tables, orders, POS, KDS, inventory, reports

## Testing

```bash
php artisan test
```
