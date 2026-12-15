# StudentHub REST API Documentation

Base URL (Development): `http://localhost:5000/api`

All responses use JSON and follow a consistent envelope:

```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": {}
}
```

Errors return:

```json
{
  "success": false,
  "message": "Human-readable error message"
}
```

Validation errors (`400 Bad Request`) also include an `errors` array:

```json
{
  "success": false,
  "message": "Email address is required",
  "errors": [
    { "field": "email", "message": "Email address is required" }
  ]
}
```

---

## 1. Health Check

### `GET /api/health`
Verifies that the Express API is online and MySQL is reachable via the connection pool.

- **200 OK**:
```json
{
  "success": true,
  "message": "StudentHub API and MySQL database are healthy",
  "data": {
    "api": "online",
    "database": "connected",
    "timestamp": "2026-12-15T15:30:00.000Z"
  }
}
```
- **503 Service Unavailable**: Returned when MySQL is stopped, unreachable, or misconfigured.

---

## 2. Student Endpoints

### `GET /api/students`
Retrieves all students, with optional search, filtering, sorting, and pagination.

**Query Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `search` | string | Case-insensitive match against `student_id`, `full_name`, `email`, or `course` |
| `course` | string | Exact (case-insensitive) filter on `course` |
| `academic_year` | string | Exact (case-insensitive) filter on `academic_year` |
| `semester` | string | Exact (case-insensitive) filter on `semester` |
| `sort` | string | One of `newest`, `oldest`, `name_asc`, `name_desc`, `enrollment_desc`, `enrollment_asc` |
| `page` | integer | Optional page number (`>= 1`) |
| `limit` | integer | Optional page size (`1–100`) |

**200 OK:**
```json
{
  "success": true,
  "message": "Students retrieved successfully",
  "count": 1,
  "total": 1,
  "data": [
    {
      "id": 1,
      "student_id": "STU1001",
      "full_name": "Arun Kumar",
      "email": "arun.kumar@example.com",
      "phone": "+91 9876543210",
      "date_of_birth": "2003-05-14",
      "gender": "Male",
      "course": "Computer Engineering",
      "academic_year": "3rd Year",
      "semester": "Semester 5",
      "enrollment_date": "2024-08-01",
      "address": "12 Anna Salai, Chennai",
      "created_at": "2026-12-15 20:56:46",
      "updated_at": "2026-12-15 20:56:46"
    }
  ]
}
```

---

### `GET /api/students/:id`
Retrieves a single student by numeric database primary key `id`.

- **200 OK**: Returns the student object in `data`.
- **400 Bad Request**: `id` is not a positive integer.
- **404 Not Found**: `{ "success": false, "message": "Student not found" }`.

---

### `POST /api/students`
Registers a new student in MySQL.

**Required Body Fields:**
- `student_id` (2–30 chars, letters/numbers/`-`/`_`, unique)
- `full_name` (2–120 chars)
- `email` (valid email, max 150 chars, unique)
- `phone` (7–20 chars, valid phone characters)
- `course` (2–100 chars)
- `academic_year` (2–20 chars)
- `semester` (1–20 chars)
- `enrollment_date` (`YYYY-MM-DD`)

**Optional Body Fields:**
- `date_of_birth` (`YYYY-MM-DD`, cannot be in the future)
- `gender` (max 20 chars)
- `address` (max 1000 chars)

- **201 Created**: Returns the newly created student record.
- **400 Bad Request**: Validation error.
- **409 Conflict**: Duplicate `student_id` or `email`.

---

### `PUT /api/students/:id`
Updates an existing student record. Unchanged `student_id` and `email` belonging to the same `id` are allowed.

- **200 OK**: Returns the updated student record.
- **400 Bad Request**: Validation error.
- **404 Not Found**: Student does not exist.
- **409 Conflict**: `student_id` or `email` conflicts with another student.

---

### `DELETE /api/students/:id`
Deletes a student record from MySQL.

- **200 OK**: Returns `{ id, student_id, full_name }` of the deleted record.
- **404 Not Found**: Student does not exist.
