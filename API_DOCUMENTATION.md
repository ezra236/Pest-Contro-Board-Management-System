# PCPB Management System - API Documentation

## 📋 Table of Contents
1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL & Headers](#base-url--headers)
4. [Error Handling](#error-handling)
5. [Endpoints](#endpoints)
6. [Data Models](#data-models)
7. [Rate Limiting](#rate-limiting)

---

## 🎯 Overview

The PCPB Management System API is a RESTful API built with Laravel that provides comprehensive endpoints for user management, product registration, and administrative functions. All responses are in JSON format.

**Base URL**: `https://api.pcpb.com/api/v1` (Production)
**Base URL**: `http://localhost:8000/api` (Development)

---

## 🔐 Authentication

### Authentication Flow
1. **Login**: POST `/auth/login` with email/password
2. **OTP Verification**: POST `/auth/verify-otp` with 6-digit OTP
3. **Token Usage**: Include `Authorization: Bearer {token}` in subsequent requests

### Token Management
- **Token Type**: Laravel Sanctum API Token
- **Token Expiry**: 24 hours (configurable)
- **Storage**: Store token in localStorage or secure storage
- **Refresh**: Re-authenticate when token expires

---

## 📡 Base URL & Headers

### Required Headers
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer {your_token}
```

### Example Request
```bash
curl -X GET "http://localhost:8000/api/products" \
  -H "Authorization: Bearer 1|abc123def456" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json"
```

---

## ❌ Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "field_name": ["Validation error message"]
  },
  "code": "ERROR_CODE"
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `500` - Server Error

### Common Error Codes
```json
{
  "AUTH_001": "Invalid credentials",
  "AUTH_002": "Account pending approval",
  "AUTH_003": "Account suspended",
  "AUTH_004": "OTP expired",
  "PERM_001": "Insufficient permissions",
  "VAL_001": "Validation failed"
}
```

---

## 📡 Endpoints

## 🔐 Authentication Endpoints

### POST `/auth/login`
**Description**: Authenticate user with email and password

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "Login successful. Please verify your OTP.",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "phone_number": "+1234567890",
    "department": "IT",
    "position": "Developer",
    "status": "ACTIVE",
    "role": "user",
    "access_privileges": {
      "can_view": true,
      "can_edit": false,
      "can_delete": false,
      "can_import": false,
      "can_export": false
    }
  }
}
```

**Error Response** (401):
```json
{
  "success": false,
  "message": "Your account is pending approval. Please contact an administrator to activate your account.",
  "user_status": "PENDING"
}
```

---

### POST `/auth/verify-otp`
**Description**: Verify OTP to complete authentication

**Request Body**:
```json
{
  "otp": "123456"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "status": "ACTIVE",
    "role": "user"
  },
  "token": "1|abc123def456ghi789jkl012mno345pqr678stu901vwx234yz"
}
```

**Error Response** (422):
```json
{
  "success": false,
  "message": "Invalid OTP. Please try again.",
  "errors": {
    "otp": ["The OTP field is required."]
  }
}
```

---

### POST `/auth/resend-otp`
**Description**: Resend OTP to user's email

**Request Body**:
```json
{
  "email": "user@example.com"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "OTP has been resent to your email."
}
```

---

### POST `/auth/register`
**Description**: Register new user account

**Request Body**:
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

**Success Response** (201):
```json
{
  "success": true,
  "message": "Registration successful. Please wait for admin approval.",
  "user": {
    "id": 2,
    "name": "John Doe",
    "email": "user@example.com",
    "status": "PENDING",
    "role": "user"
  }
}
```

---

### POST `/auth/logout`
**Description**: Logout user and invalidate token

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 👥 User Management Endpoints

### GET `/admin/users`
**Description**: Get all users (Admin only)

**Headers**: `Authorization: Bearer {token}`

**Query Parameters**:
- `search` (string): Search by name, email, department
- `role` (string): Filter by role (user, admin, super_admin)
- `status` (string): Filter by status (PENDING, ACTIVE, INACTIVE, SUSPENDED)
- `page` (integer): Page number (default: 1)
- `per_page` (integer): Items per page (default: 15)

**Example Request**:
```bash
GET /admin/users?search=john&role=user&status=ACTIVE&page=1&per_page=10
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "phone_number": "+1234567890",
        "department": "IT",
        "position": "Developer",
        "status": "ACTIVE",
        "role": "user",
        "access_privileges": {
          "can_view": true,
          "can_edit": false,
          "can_delete": false,
          "can_import": false,
          "can_export": false
        },
        "created_at": "2024-01-15T10:30:00.000000Z",
        "updated_at": "2024-01-15T10:30:00.000000Z"
      }
    ],
    "first_page_url": "http://localhost:8000/api/admin/users?page=1",
    "from": 1,
    "last_page": 1,
    "last_page_url": "http://localhost:8000/api/admin/users?page=1",
    "next_page_url": null,
    "path": "http://localhost:8000/api/admin/users",
    "per_page": 10,
    "prev_page_url": null,
    "to": 1,
    "total": 1
  }
}
```

---

### GET `/admin/users/{id}`
**Description**: Get specific user by ID (Admin only)

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone_number": "+1234567890",
    "department": "IT",
    "position": "Developer",
    "status": "ACTIVE",
    "role": "user",
    "access_privileges": {
      "can_view": true,
      "can_edit": false,
      "can_delete": false,
      "can_import": false,
      "can_export": false
    },
    "created_at": "2024-01-15T10:30:00.000000Z",
    "updated_at": "2024-01-15T10:30:00.000000Z"
  }
}
```

---

### PUT `/admin/users/{id}`
**Description**: Update user (Admin only)

**Headers**: `Authorization: Bearer {token}`

**Request Body**:
```json
{
  "name": "John Smith",
  "department": "Marketing",
  "position": "Manager",
  "status": "ACTIVE",
  "role": "admin",
  "access_privileges": {
    "can_view": true,
    "can_edit": true,
    "can_delete": false,
    "can_import": true,
    "can_export": true
  }
}
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": 1,
    "name": "John Smith",
    "email": "john@example.com",
    "department": "Marketing",
    "position": "Manager",
    "status": "ACTIVE",
    "role": "admin",
    "access_privileges": {
      "can_view": true,
      "can_edit": true,
      "can_delete": false,
      "can_import": true,
      "can_export": true
    }
  }
}
```

---

### DELETE `/admin/users/{id}`
**Description**: Delete user (Admin only)

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

## 📦 Product Management Endpoints

### GET `/products`
**Description**: Get all products

**Headers**: `Authorization: Bearer {token}`

**Query Parameters**:
- `search` (string): Search by name, registration number, manufacturer
- `status` (string): Filter by status (Active, Inactive)
- `page` (integer): Page number (default: 1)
- `per_page` (integer): Items per page (default: 15)

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 1,
        "name": "Pest Control Solution A",
        "registration_number": "REG-2024-001",
        "manufacturer": "ABC Chemicals Ltd",
        "registration_date": "2024-01-15",
        "expiry_date": "2025-01-15",
        "status": "Active",
        "product_classification": "Insecticide",
        "registration_type": "Full Registration",
        "registrant": "John Doe",
        "agent": "XYZ Agency",
        "situation_of_use": "Agricultural use",
        "application_method": "Spray application",
        "precautions": "Use protective equipment",
        "created_at": "2024-01-15T10:30:00.000000Z",
        "updated_at": "2024-01-15T10:30:00.000000Z"
      }
    ],
    "total": 1,
    "per_page": 15
  }
}
```

---

### GET `/products/{id}`
**Description**: Get specific product by ID

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Pest Control Solution A",
    "registration_number": "REG-2024-001",
    "manufacturer": "ABC Chemicals Ltd",
    "registration_date": "2024-01-15",
    "expiry_date": "2025-01-15",
    "status": "Active",
    "product_classification": "Insecticide",
    "registration_type": "Full Registration",
    "registrant": "John Doe",
    "agent": "XYZ Agency",
    "situation_of_use": "Agricultural use",
    "application_method": "Spray application",
    "precautions": "Use protective equipment",
    "created_at": "2024-01-15T10:30:00.000000Z",
    "updated_at": "2024-01-15T10:30:00.000000Z"
  }
}
```

---

### POST `/products`
**Description**: Create new product

**Headers**: `Authorization: Bearer {token}`

**Request Body**:
```json
{
  "name": "New Pest Control Product",
  "registration_number": "REG-2024-002",
  "manufacturer": "DEF Chemicals Ltd",
  "registration_date": "2024-01-20",
  "expiry_date": "2025-01-20",
  "status": "Active",
  "product_classification": "Herbicide",
  "registration_type": "Provisional Registration",
  "registrant": "Jane Smith",
  "agent": "LMN Agency",
  "situation_of_use": "Agricultural and residential use",
  "application_method": "Spray and soil application",
  "precautions": "Keep away from children and pets"
}
```

**Success Response** (201):
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": 2,
    "name": "New Pest Control Product",
    "registration_number": "REG-2024-002",
    "manufacturer": "DEF Chemicals Ltd",
    "registration_date": "2024-01-20",
    "expiry_date": "2025-01-20",
    "status": "Active",
    "product_classification": "Herbicide",
    "registration_type": "Provisional Registration",
    "registrant": "Jane Smith",
    "agent": "LMN Agency",
    "situation_of_use": "Agricultural and residential use",
    "application_method": "Spray and soil application",
    "precautions": "Keep away from children and pets",
    "created_at": "2024-01-20T10:30:00.000000Z",
    "updated_at": "2024-01-20T10:30:00.000000Z"
  }
}
```

---

### PUT `/products/{id}`
**Description**: Update product

**Headers**: `Authorization: Bearer {token}`

**Request Body**:
```json
{
  "name": "Updated Pest Control Product",
  "manufacturer": "Updated Chemicals Ltd",
  "status": "Inactive",
  "situation_of_use": "Updated use description"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "id": 1,
    "name": "Updated Pest Control Product",
    "registration_number": "REG-2024-001",
    "manufacturer": "Updated Chemicals Ltd",
    "registration_date": "2024-01-15",
    "expiry_date": "2025-01-15",
    "status": "Inactive",
    "product_classification": "Insecticide",
    "registration_type": "Full Registration",
    "registrant": "John Doe",
    "agent": "XYZ Agency",
    "situation_of_use": "Updated use description",
    "application_method": "Spray application",
    "precautions": "Use protective equipment",
    "updated_at": "2024-01-20T10:30:00.000000Z"
  }
}
```

---

### DELETE `/products/{id}`
**Description**: Delete product

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## 📥 Import/Export Endpoints

### POST `/products/import`
**Description**: Import products from CSV/Excel file

**Headers**: `Authorization: Bearer {token}`

**Request Body** (multipart/form-data):
```
file: [CSV/Excel file]
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "Import completed successfully",
  "data": {
    "total_rows": 100,
    "imported_rows": 95,
    "failed_rows": 5,
    "errors": [
      {
        "row": 3,
        "errors": ["Registration number already exists"]
      },
      {
        "row": 7,
        "errors": ["Invalid registration date format"]
      }
    ]
  }
}
```

---

### GET `/products/export`
**Description**: Export products to CSV

**Headers**: `Authorization: Bearer {token}`

**Query Parameters**:
- `format` (string): Export format (csv, xlsx) - default: csv
- `filters` (string): JSON encoded filters

**Success Response** (200):
```
Content-Type: text/csv
Content-Disposition: attachment; filename="products_export.csv"

Name,Registration Number,Manufacturer,Registration Date,Expiry Date,Status
Pest Control Solution A,REG-2024-001,ABC Chemicals Ltd,2024-01-15,2025-01-15,Active
```

---

## 🔧 Setup Endpoints

### GET `/setup/product-classes`
**Description**: Get all product classes

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Insecticide",
      "status": "Active",
      "created_at": "2024-01-15T10:30:00.000000Z",
      "updated_at": "2024-01-15T10:30:00.000000Z"
    },
    {
      "id": 2,
      "name": "Herbicide",
      "status": "Active",
      "created_at": "2024-01-15T10:30:00.000000Z",
      "updated_at": "2024-01-15T10:30:00.000000Z"
    }
  ]
}
```

---

### GET `/setup/registration-types`
**Description**: Get all registration types

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Full Registration",
      "status": "Active",
      "created_at": "2024-01-15T10:30:00.000000Z",
      "updated_at": "2024-01-15T10:30:00.000000Z"
    },
    {
      "id": 2,
      "name": "Provisional Registration",
      "status": "Active",
      "created_at": "2024-01-15T10:30:00.000000Z",
      "updated_at": "2024-01-15T10:30:00.000000Z"
    }
  ]
}
```

---

### GET `/setup/active-ingredients`
**Description**: Get all active ingredients

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Glyphosate",
      "status": "Active",
      "created_at": "2024-01-15T10:30:00.000000Z",
      "updated_at": "2024-01-15T10:30:00.000000Z"
    },
    {
      "id": 2,
      "name": "Permethrin",
      "status": "Active",
      "created_at": "2024-01-15T10:30:00.000000Z",
      "updated_at": "2024-01-15T10:30:00.000000Z"
    }
  ]
}
```

---

## 📊 Analytics Endpoints

### GET `/analytics/dashboard`
**Description**: Get dashboard analytics

**Headers**: `Authorization: Bearer {token}`

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "total_products": 150,
    "active_products": 120,
    "expiring_soon": 15,
    "expired_products": 5,
    "total_users": 25,
    "active_users": 20,
    "pending_users": 3,
    "suspended_users": 2,
    "recent_activities": [
      {
        "id": 1,
        "action": "Product Created",
        "description": "New product 'Pest Control X' was created",
        "user": "John Doe",
        "created_at": "2024-01-20T10:30:00.000000Z"
      }
    ]
  }
}
```

---

## 📋 Data Models

### User Model
```json
{
  "id": "integer",
  "name": "string",
  "email": "string (unique)",
  "password": "string (hashed)",
  "phone_number": "string (nullable)",
  "department": "string (nullable)",
  "position": "string (nullable)",
  "status": "enum (PENDING, ACTIVE, INACTIVE, SUSPENDED)",
  "role": "enum (user, admin, super_admin)",
  "access_privileges": "json (nullable)",
  "otp": "string (nullable)",
  "email_verified_at": "datetime (nullable)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Product Model
```json
{
  "id": "integer",
  "name": "string",
  "registration_number": "string (unique)",
  "manufacturer": "string (nullable)",
  "registration_date": "date",
  "expiry_date": "date",
  "status": "enum (Active, Inactive)",
  "product_classification": "string (nullable)",
  "registration_type": "string (nullable)",
  "registrant": "string (nullable)",
  "agent": "string (nullable)",
  "situation_of_use": "text (nullable)",
  "application_method": "text (nullable)",
  "precautions": "text (nullable)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Access Privileges Model
```json
{
  "can_view": "boolean",
  "can_edit": "boolean",
  "can_delete": "boolean",
  "can_import": "boolean",
  "can_export": "boolean"
}
```

---

## ⚡ Rate Limiting

### Default Limits
- **Authentication endpoints**: 5 requests per minute
- **API endpoints**: 60 requests per minute
- **Import/Export endpoints**: 10 requests per hour

### Rate Limit Headers
```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 1642672800
```

### Rate Limit Exceeded Response
```json
{
  "success": false,
  "message": "Too many requests. Please try again later.",
  "retry_after": 60
}
```

---

## 🔧 Testing

### Postman Collection
Import the following collection for testing:

```json
{
  "info": {
    "name": "PCPB API Collection",
    "description": "Complete API collection for PCPB Management System"
  },
  "item": [
    {
      "name": "Authentication",
      "item": [
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"user@example.com\",\n  \"password\": \"password123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            }
          }
        }
      ]
    }
  ]
}
```

### Environment Variables
```json
{
  "base_url": "http://localhost:8000/api",
  "token": "your_auth_token_here"
}
```

---

## 📞 Support

For API support and questions:
- **Email**: api-support@pcpb.com
- **Documentation**: [API Documentation Wiki]
- **Status Page**: [API Status]

---

*Last Updated: December 2024*
*API Version: v1.0.0* 