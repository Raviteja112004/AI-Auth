# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!@#"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

#### POST /auth/login
Login and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!@#"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "accessToken": "jwt_token",
  "refreshToken": "refresh_token",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

**MFA Required Response:**
```json
{
  "message": "MFA required",
  "requires_mfa": true,
  "risk_score": 0.65,
  "reason": "Medium risk detected"
}
```

#### POST /auth/logout
Logout and revoke session.

**Headers:**
- Authorization: Bearer <token>

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

#### POST /auth/refresh
Refresh access token.

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

**Response:**
```json
{
  "accessToken": "new_jwt_token",
  "refreshToken": "new_refresh_token"
}
```

#### GET /auth/me
Get current user information.

**Headers:**
- Authorization: Bearer <token>

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER",
    "last_login_at": "2024-01-01T00:00:00.000Z",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### MFA

#### POST /auth/request-mfa
Request MFA OTP.

**Headers:**
- Authorization: Bearer <token>

**Response:**
```json
{
  "message": "MFA OTP generated",
  "mfa_token_id": "uuid",
  "expires_at": "2024-01-01T00:05:00.000Z",
  "otp": "123456" // Only in development
}
```

#### POST /auth/verify-mfa
Verify MFA OTP.

**Headers:**
- Authorization: Bearer <token>

**Request Body:**
```json
{
  "otp": "123456",
  "mfa_token_id": "uuid"
}
```

**Response:**
```json
{
  "message": "MFA verified successfully",
  "verified": true,
  "elevated_until": "2024-01-01T00:10:00.000Z"
}
```

### Users (Admin Only)

#### GET /users
Get all users.

**Query Parameters:**
- page: Page number (default: 1)
- limit: Items per page (default: 10)
- role: Filter by role
- search: Search by name or email

**Response:**
```json
{
  "users": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

#### GET /users/:id
Get user by ID.

#### PATCH /users/:id/role
Update user role.

**Request Body:**
```json
{
  "role": "MANAGER"
}
```

#### PATCH /users/:id/status
Toggle user active status.

#### GET /users/:id/logs
Get user access logs.

### Access Logs

#### GET /logs
Get access logs with filters.

**Query Parameters:**
- page: Page number
- limit: Items per page
- userId: Filter by user ID
- role: Filter by role
- decision: Filter by decision (ALLOW, MFA_REQUIRED, DENY)
- startDate: Start date filter
- endDate: End date filter
- minRiskScore: Minimum risk score
- maxRiskScore: Maximum risk score
- resource: Filter by resource
- action: Filter by action

**Response:**
```json
{
  "logs": [...],
  "pagination": {
    "total": 1000,
    "page": 1,
    "limit": 50,
    "totalPages": 20
  }
}
```

#### GET /logs/stats
Get access log statistics.

**Response:**
```json
{
  "total": 1000,
  "byDecision": {
    "ALLOW": 800,
    "MFA_REQUIRED": 150,
    "DENY": 50
  },
  "byRole": {
    "ADMIN": 100,
    "USER": 900
  },
  "averageRiskScore": 0.35,
  "mfaRequired": 150,
  "mfaRate": 15.0
}
```

#### GET /logs/high-risk-users
Get users with most high-risk attempts.

### ML Metrics

#### GET /ml/metrics
Get ML model performance metrics.

**Response:**
```json
{
  "model_name": "RandomForest",
  "accuracy": 0.95,
  "precision": 0.93,
  "recall": 0.92,
  "f1_score": 0.925,
  "roc_auc": 0.98,
  "confusion_matrix": {
    "true_negative": 800,
    "false_positive": 20,
    "false_negative": 30,
    "true_positive": 150
  },
  "false_positives": 20,
  "false_negatives": 30,
  "training_date": "2024-01-01T00:00:00.000Z"
}
```

### Dashboard

#### GET /dashboard
Get dashboard data for current user.

**Response:**
```json
{
  "user": {...},
  "recentLogs": [...],
  "accessibleResources": [...]
}
```

## Error Responses

All errors follow this format:

```json
{
  "error": "Error type",
  "message": "Human-readable error message",
  "requestId": "uuid" // For tracking
}
```

**Status Codes:**
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error
- 503: Service Unavailable

