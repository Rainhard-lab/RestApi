# API Documentation

Base URL: (http://localhost:3000/api)

## Response Format
- Success: `{ success: true, message, data, pagination? }`
- Error: `{ success: false, message, errors? }`

## Auth
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | - | Daftar user baru (role USER) |
| POST | `/auth/login` | - | Login dan dapatkan access + refresh token |
| POST | `/auth/refresh` | - | Tukar refresh token menjadi access token baru |
| GET | `/auth/me` | Bearer | Profil user saat ini |

### Register
Request:
```json
POST /auth/register
{ "name": "Jane", "email": "jane@example.com", "password": "StrongPass123" }
```
Response 201:
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": 2, "name": "Jane", "email": "jane@example.com", "role": "USER", "createdAt": "...", "updatedAt": "..." },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

### Login
```json
POST /auth/login
{ "email": "admin@example.com", "password": "AdminPass123!" }
```

### Refresh
```json
POST /auth/refresh
{ "refreshToken": "<refresh_token>" }
```

### Me
```http
GET /auth/me
Authorization: Bearer <access_token>
```

## Projects
Semua endpoint membutuhkan Bearer token.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/projects` | List project (pagination, search, sort) |
| GET | `/projects/:id` | Detail project + tasks |
| POST | `/projects` | Buat project baru (owner = user login) |
| PUT | `/projects/:id` | Update (owner/admin) |
| DELETE | `/projects/:id` | Hapus (owner/admin) |

Query list:
- `page` (default 1), `limit` (default 10, max 50)
- `search` (name/description), `ownerId`
- `sortBy` (`createdAt`, `name`, `id`), `order` (`asc`/`desc`)

Create body:
```json
{ "name": "Platform Revamp", "description": "Rebuild core tools" }
```

## Tasks
Semua endpoint membutuhkan Bearer token.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/tasks` | List task (pagination + filter + search + sort) |
| GET | `/tasks/:id` | Detail task |
| POST | `/tasks` | Buat task (hanya project owner/admin) |
| PUT | `/tasks/:id` | Update (creator/project owner/admin) |
| DELETE | `/tasks/:id` | Hapus (creator/project owner/admin) |

Query list:
- `page`, `limit`, `search`
- `status` (`TODO`, `IN_PROGRESS`, `DONE`)
- `priority` (`LOW`, `MEDIUM`, `HIGH`)
- `projectId`, `assigneeId`
- `dueFrom`, `dueTo` (ISO date)
- `sortBy` (`createdAt`, `dueDate`, `priority`, `status`, `title`)
- `order` (`asc`/`desc`)

Create body:
```json
{
  "title": "Set up CI/CD",
  "description": "Configure GitHub Actions",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2025-01-20T00:00:00.000Z",
  "projectId": 1,
  "assigneeId": 2,
  "labels": [1, 3]
}
```

## Labels
Semua endpoint membutuhkan Bearer token.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/labels` | List label (pagination, filter) |
| GET | `/labels/:id` | Detail label + tasks terkait |
| POST | `/labels` | Buat label baru |
| PUT | `/labels/:id` | Update (creator/admin) |
| DELETE | `/labels/:id` | Hapus (creator/admin) |

Query list:
- `page`, `limit`
- `search` (name)
- `color`
- `ownerId`
- `sortBy` (`createdAt`, `name`, `id`), `order` (`asc`/`desc`)

Create body:
```json
{ "name": "Urgent", "color": "red" }
```

## Health Check
```http
GET /health
```
Response 200:
```json
{
  "success": true,
  "message": "OK",
  "data": {
    "status": "healthy",
    "timestamp": "2025-01-15T17:00:00Z",
    "uptime": 123.45
  }
}
```

## Error Codes (ringkas)
- 400 Validation error
- 401 Unauthorized / token invalid
- 403 Forbidden (role/ownership)
- 404 Not found
- 409 Conflict (duplikat)
- 500 Server error
