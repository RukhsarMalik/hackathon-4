# API Contract: Authentication

**Router prefix**: `/auth`
**Tags**: `auth`
**Auth required**: None (these endpoints create/issue tokens)

---

## POST /auth/register

**Purpose**: Create a new student account and return a JWT token.

**Request body** (`application/json`):
```json
{
  "email": "student@example.com",
  "password": "securepassword123",
  "full_name": "Jane Doe"
}
```

**Validation**:
- `email`: valid email format, unique in DB
- `password`: min 8 chars
- `full_name`: min 1 char

**Responses**:

`201 Created`:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "student@example.com",
    "full_name": "Jane Doe",
    "tier": "free",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Account created successfully"
}
```

`409 Conflict` — duplicate email:
```json
{
  "success": false,
  "error_code": "email_already_registered",
  "message": "An account with this email already exists.",
  "data": null
}
```

`422 Unprocessable Entity` — validation failure (FastAPI default).

---

## POST /auth/login

**Purpose**: Authenticate an existing student and return a JWT token.

**Request body** (`application/json`):
```json
{
  "email": "student@example.com",
  "password": "securepassword123"
}
```

**Responses**:

`200 OK`:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "student@example.com",
      "full_name": "Jane Doe",
      "tier": "free"
    }
  },
  "message": null
}
```

`401 Unauthorized` — wrong credentials:
```json
{
  "success": false,
  "error_code": "invalid_credentials",
  "message": "Incorrect email or password.",
  "data": null
}
```

---

## GET /health

**Tags**: `system`
**Auth required**: None

**Purpose**: Health check for Docker and load balancer.

`200 OK`:
```json
{
  "status": "ok",
  "version": "1.0.0"
}
```

---

## Auth Header (all protected endpoints)

```
Authorization: Bearer <token>
```

`401` if missing or expired:
```json
{
  "success": false,
  "error_code": "invalid_token",
  "message": "Token is invalid or expired. Please log in again.",
  "data": null
}
```
