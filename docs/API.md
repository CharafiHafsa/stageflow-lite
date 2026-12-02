# StageFlow Lite API Documentation

## 1. Overview

StageFlow Lite provides REST API endpoints for managing interns, internships, and tasks. The API is implemented using Next.js Route Handlers, MongoDB, Mongoose, and Zod validation.

All endpoints use JSON request and response bodies unless otherwise specified.

**Base path:** `/api`

**Local development URL:** `http://localhost:3000/api`

## 2. Response Format

Successful responses generally follow this structure:

```json
{
  "success": true,
  "data": {}
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Description of the error"
  }
}
```

Some successful operations also return a `message` field.

## 3. Health Endpoint

### GET `/health`

Checks application availability and MongoDB connectivity.

**Successful response — HTTP 200**

```json
{
  "success": true,
  "application": "Stageflow Lite",
  "database": "connected",
  "status": "healthy"
}
```

**Unsuccessful response — HTTP 503**

```json
{
  "success": false,
  "application": "Stageflow Lite",
  "database": "disconnected",
  "status": "unhealthy"
}
```

## 4. Intern Endpoints

### GET `/interns`

Retrieves all interns.

**Successful response — HTTP 200**

```json
{
  "success": true,
  "data": []
}
```

### POST `/interns`

Creates a new intern.

**Request body**

```json
{
  "firstName": "Sarah",
  "lastName": "Amrani",
  "email": "sarah@example.com"
}
```

The request is validated using `createInternSchema`.

**Successful response — HTTP 201**

```json
{
  "success": true,
  "data": {}
}
```

### GET `/interns/{id}`

Retrieves an intern by MongoDB ObjectId.

### PATCH `/interns/{id}`

Updates an existing intern. The request body is validated using `updateInternSchema`.

### DELETE `/interns/{id}`

Deactivates an intern rather than physically deleting the database record.

**Successful response — HTTP 200**

```json
{
  "success": true,
  "data": {},
  "message": "Intern deactivated successfully"
}
```

## 5. Internship Endpoints

### GET `/internships`

Retrieves all internships.

### POST `/internships`

Creates a new internship.

**Request body**

```json
{
  "title": "Software Engineering Internship",
  "company": "Example Company",
  "description": "Development and security-related activities",
  "startDate": "2026-07-01T00:00:00.000Z",
  "endDate": "2026-09-01T00:00:00.000Z",
  "supervisorName": "Ahmed Benali",
  "supervisorEmail": "ahmed@example.com",
  "internIds": []
}
```

**Validation rules — `createInternshipSchema`**

| Field | Validation |
|---|---|
| `title` | Required string, 2–100 characters |
| `company` | Required string, 2–100 characters |
| `description` | Optional string, maximum 1,000 characters |
| `startDate` | Required, coercible to a valid date |
| `endDate` | Required, coercible to a valid date |
| `supervisorName` | Required string, 2–100 characters |
| `supervisorEmail` | Required valid email, maximum 254 characters, converted to lowercase |
| `internIds` | Array of strings; defaults to an empty array |

The end date must be on or after the start date. Unknown fields are rejected because the schema uses `.strict()`.

**Successful response — HTTP 201**

```json
{
  "success": true,
  "data": {}
}
```

### GET `/internships/{id}`

Retrieves an internship by MongoDB ObjectId.

### PATCH `/internships/{id}`

Updates an existing internship.

The request is validated using `updateInternshipSchema`. All fields are optional, but at least one field must be provided.

Supported fields:

- `title`
- `company`
- `description`
- `startDate`
- `endDate`
- `supervisorName`
- `supervisorEmail`
- `internIds`
- `status`: `PLANNED`, `ACTIVE`, or `COMPLETED`

Unknown fields are rejected.

### DELETE `/internships/{id}`

Deletes an internship.

**Successful response — HTTP 200**

```json
{
  "success": true,
  "message": "Internship deleted successfully"
}
```

## 6. Task Endpoints

### GET `/tasks`

Retrieves tasks. Optional query parameters allow filtering by intern or internship.

**Retrieve all tasks**

`GET /tasks`

**Filter by intern**

`GET /tasks?internId={internId}`

**Filter by internship**

`GET /tasks?internshipId={internshipId}`

If both query parameters are supplied, the `internId` filter takes precedence.

### POST `/tasks`

Creates a task.

**Request body**

```json
{
  "title": "Review application security",
  "description": "Review the application's security requirements",
  "internshipId": "MONGODB_INTERNSHIP_ID",
  "internId": "MONGODB_INTERN_ID",
  "priority": "HIGH",
  "dueDate": "2026-08-15T00:00:00.000Z"
}
```

**Validation rules — `createTaskSchema`**

| Field | Validation |
|---|---|
| `title` | Required string, 2–150 characters |
| `description` | Optional string, maximum 2,000 characters |
| `internshipId` | Required string |
| `internId` | Required string |
| `priority` | `LOW`, `MEDIUM`, or `HIGH`; defaults to `MEDIUM` |
| `dueDate` | Optional, coercible to a valid date |

Unknown fields are rejected.

**Successful response — HTTP 201**

```json
{
  "success": true,
  "data": {}
}
```

### GET `/tasks/{id}`

Retrieves a task by MongoDB ObjectId.

### PATCH `/tasks/{id}`

Updates an existing task.

The request is validated using `updateTaskSchema`. At least one field must be provided.

Supported fields:

- `title`
- `description`
- `internshipId`
- `internId`
- `priority`: `LOW`, `MEDIUM`, or `HIGH`
- `status`: `TODO`, `IN_PROGRESS`, or `COMPLETED`
- `dueDate`

Unknown fields are rejected.

### DELETE `/tasks/{id}`

Deletes a task.

**Successful response — HTTP 200**

```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

## 7. Validation and Error Handling

Request validation is performed using Zod schemas before service operations are executed.

The API handles the following error categories:

| Error code | HTTP status | Description |
|---|---:|---|
| `INVALID_JSON` | 400 | The request body does not contain valid JSON |
| `VALIDATION_ERROR` | 400 | The request body does not satisfy the validation schema |
| `INVALID_ID` | 400 | The supplied MongoDB ObjectId is invalid |
| `DUPLICATE_RESOURCE` | 409 | A duplicate-key database error occurred |
| Service-specific error codes | Defined by the service | An application or business-logic error occurred |
| `INTERNAL_SERVER_ERROR` | 500 | An unexpected error occurred |

Service errors are returned using their associated `statusCode`, `code`, and message.

Validation errors may also include a `details` field containing flattened Zod validation information.

### Example: Invalid JSON

```json
{
  "success": false,
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body must contain valid JSON"
  }
}
```

### Example: Duplicate resource

```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_RESOURCE",
    "message": "this resource already exists"
  }
}
```

Unexpected errors are logged on the server and returned to the client with a generic message rather than exposing internal error details.

## 8. Implementation Notes

- API routes are implemented using Next.js Route Handlers.
- MongoDB access is managed through Mongoose.
- Zod schemas validate incoming request data.
- Business logic is separated into feature services.
- Repository modules handle data access.
- MongoDB ObjectIds are validated before operations on individual resources.
- Centralized error handling provides a consistent error response structure.
- Deleting an intern performs deactivation, while internship and task deletion use their respective delete service operations.
