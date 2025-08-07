# PCPB Management System - Technical Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture Overview](#architecture-overview)
4. [Backend Documentation](#backend-documentation)
5. [Frontend Documentation](#frontend-documentation)
6. [API Documentation](#api-documentation)
7. [Database Schema](#database-schema)
8. [Authentication & Authorization](#authentication--authorization)
9. [Code Structure](#code-structure)
10. [Development Setup](#development-setup)
11. [Deployment](#deployment)

---

## 🎯 Project Overview

**PCPB Management System** is a comprehensive pest control product registration and management platform built with Laravel (Backend) and Next.js (Frontend). The system provides advanced user management, product registration, renewal tracking, and administrative features with role-based access control.

### Key Features
- 🔐 Multi-factor authentication (OTP)
- 👥 Role-based user management (User, Admin, Super Admin)
- 🔑 Granular access privileges system
- 📊 Product registration and management
- 🔄 Renewal tracking and notifications
- 📈 Analytics and reporting
- 📥 Import/Export functionality
- 🎨 Modern, responsive UI

---

## 🛠 Technology Stack

### Backend (Laravel)
- **Framework**: Laravel 12.x
- **PHP Version**: 8.2+
- **Database**: MySQL/PostgreSQL
- **Authentication**: Laravel Sanctum
- **API**: RESTful API with JSON responses
- **Validation**: Laravel Validator
- **File Processing**: Maatwebsite Excel (v3.1)

### Frontend (Next.js)
- **Framework**: Next.js 15.3.4
- **Language**: TypeScript 5.8.3
- **UI Library**: React 19.0.0
- **Styling**: Tailwind CSS 4.x
- **State Management**: React Hooks
- **HTTP Client**: Axios
- **Notifications**: SweetAlert2, React Hot Toast
- **Icons**: React Icons
- **Animations**: AOS (Animate On Scroll)

### Development Tools
- **Package Manager**: Composer (PHP), npm (Node.js)
- **Code Quality**: ESLint, Laravel Pint
- **Testing**: PHPUnit
- **Version Control**: Git

---

## 🏗 Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │◄──►│   (Laravel)     │◄──►│   (MySQL)       │
│                 │    │                 │    │                 │
│ • React 19      │    │ • Laravel 12    │    │ • Users         │
│ • TypeScript    │    │ • PHP 8.2+      │    │ • Products      │
│ • Tailwind CSS  │    │ • Sanctum Auth  │    │ • Renewals      │
│ • SweetAlert2   │    │ • REST API      │    │ • Setup Data    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Architecture Patterns
- **MVC Pattern**: Laravel backend follows Model-View-Controller
- **API-First**: RESTful API design
- **Component-Based**: React components for frontend
- **Middleware Pattern**: Laravel middleware for authentication and authorization

---

## 🔧 Backend Documentation

### Core Components

#### 1. Authentication System
```php
// File: app/Http/Controllers/AuthController.php
class AuthController extends Controller
{
    // Multi-factor authentication with OTP
    public function login(Request $request): JsonResponse
    public function verifyOTP(Request $request): JsonResponse
    public function resendOTP(Request $request): JsonResponse
    public function register(Request $request): JsonResponse
    public function forgotPassword(Request $request): JsonResponse
    public function resetPassword(Request $request): JsonResponse
}
```

#### 2. User Management
```php
// File: app/Http/Controllers/UserController.php
class UserController extends Controller
{
    // User CRUD operations with role-based access
    public function getAllUsers(Request $request)
    public function updateUser(Request $request, $id)
    public function deleteUser($id)
    public function getUserById($id)
}
```

#### 3. Product Management
```php
// File: app/Http/Controllers/ProductController.php
class ProductController extends Controller
{
    // Product registration and management
    public function index(Request $request)
    public function store(Request $request)
    public function update(Request $request, $id)
    public function destroy($id)
    public function import(Request $request)
    public function export(Request $request)
}
```

#### 4. Access Control Middleware
```php
// File: app/Http/Middleware/CheckAccessPrivileges.php
class CheckAccessPrivileges
{
    // Granular permission checking
    public function handle(Request $request, Closure $next, string $privilege): Response
}

// File: app/Http/Middleware/CheckUserStatus.php
class CheckUserStatus
{
    // User status validation
    public function handle(Request $request, Closure $next, ...$statuses): Response
}
```

### Models

#### User Model
```php
// File: app/Models/User.php
class User extends Authenticatable
{
    protected $fillable = [
        'name', 'email', 'password', 'phone_number',
        'department', 'position', 'status', 'role',
        'access_privileges'
    ];

    protected $casts = [
        'access_privileges' => 'array',
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];
}
```

#### Product Model
```php
// File: app/Models/Product.php
class Product extends Model
{
    protected $fillable = [
        'name', 'registration_number', 'manufacturer',
        'registration_date', 'expiry_date', 'status',
        // ... other fields
    ];
}
```

---

## 🎨 Frontend Documentation

### Core Components

#### 1. Authentication Pages
```
pcpb-frontend/src/app/auth/
├── login/page.tsx          # Login form with OTP
├── register/page.tsx       # User registration
├── verify-otp/page.tsx     # OTP verification
├── forgot-password/page.tsx # Password reset
└── reset-password/page.tsx # New password setup
```

#### 2. Dashboard Components
```
pcpb-frontend/src/app/dashboard/
├── products/
│   ├── details/page.tsx    # Product listing
│   ├── insert/page.tsx     # Add new product
│   └── edit/page.tsx       # Edit product
├── users/page.tsx          # User management
└── renewals/page.tsx       # Renewal tracking
```

#### 3. Custom Hooks
```typescript
// File: pcpb-frontend/src/hooks/useAuth.ts
export const useAuth = () => {
    // Authentication state management
    // API calls for auth operations
    // User session management
}

// File: pcpb-frontend/src/hooks/useProducts.ts
export const useProducts = () => {
    // Product CRUD operations
    // Import/Export functionality
    // Search and filtering
}
```

#### 4. UI Components
```typescript
// File: pcpb-frontend/src/components/ui/Notification.tsx
export const Notification = {
    success: (title: string, message: string, options?: any) => void,
    error: (title: string, message: string, options?: any) => void,
    warning: (title: string, message: string, options?: any) => void,
    info: (title: string, message: string, options?: any) => void,
}
```

### State Management
- **React Hooks**: useState, useEffect, useContext
- **Custom Hooks**: useAuth, useProducts, useRenewals
- **Local Storage**: Token and user data persistence
- **Context API**: Global state management (if needed)

---

## 📡 API Documentation

### Authentication Endpoints

#### POST `/api/auth/login`
**Description**: User login with email/password
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
**Response**:
```json
{
  "success": true,
  "message": "Login successful. Please verify your OTP.",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "status": "ACTIVE",
    "role": "user"
  }
}
```

#### POST `/api/auth/verify-otp`
**Description**: Verify OTP for login completion
```json
{
  "otp": "123456"
}
```
**Response**:
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "user": { /* user object */ },
  "token": "1|abc123..."
}
```

#### POST `/api/auth/register`
**Description**: Register new user
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "phone_number": "+1234567890",
  "department": "IT",
  "position": "Developer"
}
```

### User Management Endpoints

#### GET `/api/admin/users`
**Description**: Get all users (Admin only)
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `search`: Search by name, email, department
- `role`: Filter by role (user, admin, super_admin)
- `status`: Filter by status (PENDING, ACTIVE, INACTIVE, SUSPENDED)
- `page`: Page number for pagination
- `per_page`: Items per page

#### PUT `/api/admin/users/{id}`
**Description**: Update user (Admin only)
```json
{
  "role": "admin",
  "status": "ACTIVE",
  "access_privileges": {
    "can_view": true,
    "can_edit": false,
    "can_delete": false,
    "can_import": true,
    "can_export": false
  }
}
```

### Product Management Endpoints

#### GET `/api/products`
**Description**: Get all products
**Headers**: `Authorization: Bearer {token}`
**Middleware**: `access.privileges:can_view`

#### POST `/api/products`
**Description**: Create new product
**Headers**: `Authorization: Bearer {token}`
**Middleware**: `access.privileges:can_edit`

#### PUT `/api/products/{id}`
**Description**: Update product
**Headers**: `Authorization: Bearer {token}`
**Middleware**: `access.privileges:can_edit`

#### DELETE `/api/products/{id}`
**Description**: Delete product
**Headers**: `Authorization: Bearer {token}`
**Middleware**: `access.privileges:can_delete`

### Import/Export Endpoints

#### POST `/api/products/import`
**Description**: Import products from CSV/Excel
**Headers**: `Authorization: Bearer {token}`
**Middleware**: `access.privileges:can_import`

#### GET `/api/products/export`
**Description**: Export products to CSV
**Headers**: `Authorization: Bearer {token}`
**Middleware**: `access.privileges:can_export`

### Error Responses

#### Authentication Errors
```json
{
  "success": false,
  "message": "Your account is pending approval. Please contact an administrator to activate your account.",
  "user_status": "PENDING"
}
```

#### Validation Errors
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["The email field is required."],
    "password": ["The password must be at least 8 characters."]
  }
}
```

#### Permission Errors
```json
{
  "success": false,
  "message": "Access denied. You do not have the required permission."
}
```

---

## 🗄 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NULL,
    department VARCHAR(100) NULL,
    position VARCHAR(100) NULL,
    status ENUM('PENDING', 'ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'PENDING',
    role ENUM('user', 'admin', 'super_admin') DEFAULT 'user',
    access_privileges JSON NULL,
    otp VARCHAR(6) NULL,
    email_verified_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);
```

### Products Table
```sql
CREATE TABLE products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(255) UNIQUE NOT NULL,
    manufacturer VARCHAR(255) NULL,
    registration_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    product_classification VARCHAR(255) NULL,
    registration_type VARCHAR(255) NULL,
    registrant VARCHAR(255) NULL,
    agent VARCHAR(255) NULL,
    situation_of_use TEXT NULL,
    application_method TEXT NULL,
    precautions TEXT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);
```

### Setup Tables
```sql
-- Product Classes
CREATE TABLE product_classes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

-- Product Registration Types
CREATE TABLE product_registration_types (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

-- Active Ingredients
CREATE TABLE active_ingredients (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);
```

---

## 🔐 Authentication & Authorization

### Authentication Flow
1. **Login**: User provides email/password
2. **OTP Generation**: System generates 6-digit OTP
3. **OTP Verification**: User enters OTP for verification
4. **Token Generation**: Laravel Sanctum creates API token
5. **Session Management**: Token stored in localStorage

### Authorization System

#### User Roles
- **user**: Basic access to view products
- **admin**: Full access to manage users and products
- **super_admin**: Complete system access

#### Access Privileges
```json
{
  "can_view": true,    // View products and data
  "can_edit": false,   // Edit products and data
  "can_delete": false, // Delete products and data
  "can_import": false, // Import data from files
  "can_export": false  // Export data to files
}
```

#### User Status
- **PENDING**: Account created, awaiting admin approval
- **ACTIVE**: Account approved, can access system
- **INACTIVE**: Account deactivated by admin
- **SUSPENDED**: Account suspended for violations

### Middleware Protection
```php
// Route protection examples
Route::middleware(['auth:sanctum', 'user.status:ACTIVE'])->group(function () {
    // Protected routes
});

Route::delete('/products/{id}', [ProductController::class, 'destroy'])
    ->middleware('access.privileges:can_delete');
```

---

## 📁 Code Structure

### Backend Structure
```
app/
├── Http/
│   ├── Controllers/
│   │   ├── AuthController.php
│   │   ├── UserController.php
│   │   ├── ProductController.php
│   │   └── setup/
│   │       ├── ProductsController.php
│   │       ├── CompanyController.php
│   │       └── ...
│   ├── Middleware/
│   │   ├── CheckAccessPrivileges.php
│   │   ├── CheckUserStatus.php
│   │   └── AdminMiddleware.php
│   └── Requests/
├── Models/
│   ├── User.php
│   ├── Product.php
│   ├── Renewal.php
│   └── setup/
├── Mail/
└── Providers/

routes/
├── api.php          # API routes
└── web.php          # Web routes

database/
├── migrations/      # Database migrations
└── seeders/        # Database seeders
```

### Frontend Structure
```
pcpb-frontend/src/
├── app/
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── verify-otp/page.tsx
│   │   └── ...
│   ├── dashboard/
│   │   ├── products/
│   │   ├── users/page.tsx
│   │   └── renewals/
│   └── layout.tsx
├── components/
│   ├── ui/
│   │   ├── Notification.tsx
│   │   └── ...
│   ├── auth/
│   │   ├── GuestGuard.tsx
│   │   └── AuthGuard.tsx
│   └── dashboard/
├── hooks/
│   ├── useAuth.ts
│   ├── useProducts.ts
│   └── useRenewals.ts
├── lib/
│   └── api.ts
└── types/
    └── index.ts
```

---

## 🚀 Development Setup

### Prerequisites
- PHP 8.2+
- Node.js 18+
- MySQL/PostgreSQL
- Composer
- npm

### Backend Setup
```bash
# Clone repository
git clone <repository-url>
cd PCPB_IT

# Install PHP dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Configure database in .env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pcpb_db
DB_USERNAME=root
DB_PASSWORD=

# Run migrations
php artisan migrate

# Start development server
php artisan serve
```

### Frontend Setup
```bash
# Navigate to frontend directory
cd pcpb-frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Configure API URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Start development server
npm run dev
```

### Environment Variables

#### Backend (.env)
```env
APP_NAME=PCPB Management System
APP_ENV=local
APP_KEY=base64:...
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pcpb_db
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost:3000
SESSION_DOMAIN=localhost
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_NAME=PCPB Management System
```

---

## 🚀 Deployment

### Backend Deployment
1. **Server Requirements**:
   - PHP 8.2+
   - MySQL/PostgreSQL
   - Nginx/Apache
   - SSL Certificate

2. **Deployment Steps**:
```bash
# Upload code to server
git clone <repository-url>
cd PCPB_IT

# Install dependencies
composer install --optimize-autoloader --no-dev

# Set permissions
chmod -R 755 storage bootstrap/cache

# Configure environment
cp .env.example .env
# Edit .env with production settings

# Generate key and optimize
php artisan key:generate
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run migrations
php artisan migrate --force
```

### Frontend Deployment
1. **Build for Production**:
```bash
cd pcpb-frontend
npm run build
```

2. **Deploy to Vercel/Netlify**:
   - Connect repository to Vercel
   - Configure environment variables
   - Deploy automatically on push

### Production Checklist
- [ ] SSL certificate installed
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] File permissions set correctly
- [ ] Error logging configured
- [ ] Backup strategy implemented
- [ ] Monitoring tools installed

---

## 📊 Performance Optimization

### Backend Optimizations
- **Caching**: Redis for session and cache
- **Database**: Query optimization and indexing
- **API**: Response compression and pagination
- **Files**: CDN for static assets

### Frontend Optimizations
- **Code Splitting**: Next.js automatic code splitting
- **Image Optimization**: Next.js Image component
- **Caching**: Service workers for offline support
- **Bundle Analysis**: Webpack bundle analyzer

---

## 🧪 Testing

### Backend Testing
```bash
# Run PHPUnit tests
php artisan test

# Run specific test
php artisan test --filter=UserTest
```

### Frontend Testing
```bash
# Run Jest tests
npm test

# Run E2E tests
npm run test:e2e
```

---

## 📝 Contributing

### Code Standards
- **PHP**: PSR-12 coding standards
- **JavaScript**: ESLint configuration
- **TypeScript**: Strict type checking
- **Git**: Conventional commits

### Development Workflow
1. Create feature branch
2. Implement changes
3. Write tests
4. Submit pull request
5. Code review
6. Merge to main

---

## 📞 Support

For technical support or questions:
- **Email**: support@pcpb.com
- **Documentation**: [Internal Wiki]
- **Issues**: [GitHub Issues]

---

*Last Updated: December 2024*
*Version: 1.0.0* 