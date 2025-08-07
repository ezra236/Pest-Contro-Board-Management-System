# PCPB Management System - Developer Setup Guide

## 🚀 Quick Start

This guide will help you set up the PCPB Management System development environment in under 10 minutes.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **PHP 8.2+** with extensions: `curl`, `mbstring`, `openssl`, `pdo`, `tokenizer`, `xml`, `zip`
- **Node.js 18+** and npm
- **MySQL 8.0+** or **PostgreSQL 13+**
- **Composer** (PHP package manager)
- **Git**

### Check Your Environment
```bash
# Check PHP version
php --version

# Check Node.js version
node --version

# Check Composer
composer --version

# Check Git
git --version
```

---

## 🔧 Backend Setup (Laravel)

### 1. Clone Repository
```bash
git clone <repository-url>
cd PCPB_IT
```

### 2. Install Dependencies
```bash
composer install
```

### 3. Environment Configuration
```bash
# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate
```

### 4. Database Setup
```bash
# Edit .env file with your database credentials
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pcpb_db
DB_USERNAME=root
DB_PASSWORD=your_password

# Create database
mysql -u root -p -e "CREATE DATABASE pcpb_db;"

# Run migrations
php artisan migrate
```

### 5. Start Development Server
```bash
php artisan serve
```

Your Laravel backend will be running at: `http://localhost:8000`

---

## 🎨 Frontend Setup (Next.js)

### 1. Navigate to Frontend Directory
```bash
cd pcpb-frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
# Create environment file
cp .env.example .env.local

# Edit .env.local with API URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### 4. Start Development Server
```bash
npm run dev
```

Your Next.js frontend will be running at: `http://localhost:3000`

---

## 🧪 Testing Your Setup

### 1. Backend API Test
```bash
# Test API health
curl http://localhost:8000/api/health

# Expected response: {"status": "ok"}
```

### 2. Frontend Test
- Open `http://localhost:3000` in your browser
- You should see the login page
- Try registering a new user account

### 3. Database Test
```bash
# Check if tables were created
php artisan tinker
>>> DB::table('users')->count()
```

---

## 🔐 Default Admin Account

After running migrations, you can create an admin account:

```bash
php artisan tinker
```

```php
use App\Models\User;

User::create([
    'name' => 'Admin User',
    'email' => 'admin@pcpb.com',
    'password' => bcrypt('password123'),
    'status' => 'ACTIVE',
    'role' => 'super_admin',
    'access_privileges' => [
        'can_view' => true,
        'can_edit' => true,
        'can_delete' => true,
        'can_import' => true,
        'can_export' => true
    ]
]);
```

**Default Admin Credentials:**
- Email: `admin@pcpb.com`
- Password: `password123`

---

## 🛠 Development Workflow

### 1. Making Backend Changes
```bash
# Create a new controller
php artisan make:controller NewController

# Create a new model
php artisan make:model NewModel -m

# Create a new migration
php artisan make:migration create_new_table
```

### 2. Making Frontend Changes
```bash
# Create a new page
mkdir pcpb-frontend/src/app/new-page
touch pcpb-frontend/src/app/new-page/page.tsx

# Create a new component
mkdir pcpb-frontend/src/components/new-component
touch pcpb-frontend/src/components/new-component/index.tsx
```

### 3. Database Changes
```bash
# Create migration
php artisan make:migration add_new_column_to_table

# Run migration
php artisan migrate

# Rollback migration
php artisan migrate:rollback
```

---

## 📁 Project Structure Overview

```
PCPB_IT/
├── app/                    # Laravel application logic
│   ├── Http/
│   │   ├── Controllers/   # API controllers
│   │   ├── Middleware/    # Custom middleware
│   │   └── Requests/      # Form requests
│   ├── Models/            # Eloquent models
│   └── Mail/              # Email templates
├── database/
│   ├── migrations/        # Database migrations
│   └── seeders/          # Database seeders
├── routes/
│   └── api.php           # API routes
├── pcpb-frontend/        # Next.js frontend
│   ├── src/
│   │   ├── app/          # Next.js pages
│   │   ├── components/   # React components
│   │   ├── hooks/        # Custom hooks
│   │   └── lib/          # Utilities
│   └── package.json
└── README.md
```

---

## 🔧 Common Development Tasks

### 1. Adding New API Endpoint
```bash
# 1. Create controller
php artisan make:controller NewController

# 2. Add route in routes/api.php
Route::get('/new-endpoint', [NewController::class, 'index']);

# 3. Implement method in controller
public function index()
{
    return response()->json(['data' => 'success']);
}
```

### 2. Adding New Frontend Page
```bash
# 1. Create page directory
mkdir pcpb-frontend/src/app/new-page

# 2. Create page.tsx
touch pcpb-frontend/src/app/new-page/page.tsx

# 3. Add navigation link in layout
```

### 3. Database Schema Changes
```bash
# 1. Create migration
php artisan make:migration add_new_field_to_users_table

# 2. Edit migration file
public function up()
{
    Schema::table('users', function (Blueprint $table) {
        $table->string('new_field')->nullable();
    });
}

# 3. Run migration
php artisan migrate
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. Composer Install Fails
```bash
# Clear composer cache
composer clear-cache

# Update composer
composer self-update

# Try again
composer install
```

#### 2. Database Connection Issues
```bash
# Check database connection
php artisan tinker
>>> DB::connection()->getPdo()

# Clear config cache
php artisan config:clear
```

#### 3. Frontend Build Issues
```bash
# Clear Next.js cache
rm -rf pcpb-frontend/.next

# Reinstall dependencies
cd pcpb-frontend
rm -rf node_modules package-lock.json
npm install
```

#### 4. Permission Issues
```bash
# Set proper permissions
chmod -R 755 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

---

## 📚 Useful Commands

### Backend Commands
```bash
# Clear all caches
php artisan optimize:clear

# Generate API documentation
php artisan route:list --path=api

# Run tests
php artisan test

# Check application status
php artisan about
```

### Frontend Commands
```bash
# Build for production
npm run build

# Run linting
npm run lint

# Type checking
npx tsc --noEmit
```

---

## 🔗 Useful Links

- **Backend API**: http://localhost:8000/api
- **Frontend App**: http://localhost:3000
- **Laravel Documentation**: https://laravel.com/docs
- **Next.js Documentation**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs

---

## 📞 Getting Help

If you encounter issues:

1. **Check the logs**: `storage/logs/laravel.log`
2. **Search existing issues**: GitHub Issues
3. **Ask in team chat**: Slack/Discord
4. **Create new issue**: GitHub Issues

---

## 🎉 You're Ready!

Your development environment is now set up. You can:

- ✅ Access the backend API at `http://localhost:8000`
- ✅ Access the frontend at `http://localhost:3000`
- ✅ Create and modify API endpoints
- ✅ Build new frontend features
- ✅ Work with the database

Happy coding! 🚀

---

*Last Updated: December 2024*
*Version: 1.0.0* 