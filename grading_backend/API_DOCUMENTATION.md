# Grading System API Documentation

## Overview
This is a comprehensive RESTful API for a school grading management system built with Rust (Axum framework). The system supports multi-school deployments with flexible grading configurations, student management, score tracking, and performance analytics.

## Base URL
- Development: `http://127.0.0.1:3000`

---

## 1. SCHOOL MANAGEMENT

### POST /schools - Create a School
Register a new school in the system.

**Request:**
```json
{
  "name": "Saint Benedict's Academy",
  "address": "123 Education Street, Learning City",
  "phone": "+234-123-456-7890",
  "email": "info@stbenedicts.edu.ng"
}
```

**Response:** `201 Created`
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Saint Benedict's Academy",
  "address": "123 Education Street, Learning City",
  "phone": "+234-123-456-7890",
  "email": "info@stbenedicts.edu.ng",
  "created_at": "2026-03-07T10:30:00Z"
}
```

### GET /schools - Get All Schools
Retrieve all registered school "


---

## 2. Subjects Management

### Create Subject
**POST** `/subjects`

Request Body:
```json
{
  "name": "Mathematics",
  "class_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

Response (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440010",
  "name": "Mathematics",
  "class_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Get All Subjects
**GET** `/subjects`

Response (200 OK):
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440010",
    "name": "Mathematics",
    "class_id": "550e8400-e29b-41d4-a716-446655440000"
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440011",
    "name": "English",
    "class_id": "550e8400-e29b-41d4-a716-446655440000"
  }
]
```

### Get Subjects by Class
**GET** `/subjects/:class_id`

Response (200 OK):
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440010",
    "name": "Mathematics",
    "class_id": "550e8400-e29b-41d4-a716-446655440000"
  }
]
```

### Delete Subject
**DELETE** `/subjects/:id`

Response (204 No Content)

---

## 3. Scores Management

### Score Structure
Each score consists of three components:
- `first_test`: (0-20 points)
- `second_test`: (0-20 points)
- `exam`: (0-60 points)
- `total`: Calculated as first_test + second_test + exam (0-100)

### Grade Mapping
- A+ (90-100)
- A (80-89)
- B (70-79)
- C (60-69)
- D (50-59)
- F (0-49)

### Create Score
**POST** `/scores`

Request Body:
```json
{
  "student_id": "550e8400-e29b-41d4-a716-446655440100",
  "subject_id": "550e8400-e29b-41d4-a716-446655440010",
  "first_test": 18,
  "second_test": 19,
  "exam": 55
}
```

Response (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440200",
  "student_id": "550e8400-e29b-41d4-a716-446655440100",
  "subject_id": "550e8400-e29b-41d4-a716-446655440010",
  "first_test": 18,
  "second_test": 19,
  "exam": 55,
  "total": 92
}
```

### Get All Scores
**GET** `/scores`

Response (200 OK):
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440200",
    "student_id": "550e8400-e29b-41d4-a716-446655440100",
    "subject_id": "550e8400-e29b-41d4-a716-446655440010",
    "first_test": 18,
    "second_test": 19,
    "exam": 55,
    "total": 92
  }
]
```

### Get Student Scores
**GET** `/scores/student/:student_id`

Response (200 OK):
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440200",
    "student_id": "550e8400-e29b-41d4-a716-446655440100",
    "subject_id": "550e8400-e29b-41d4-a716-446655440010",
    "first_test": 18,
    "second_test": 19,
    "exam": 55,
    "total": 92
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440201",
    "student_id": "550e8400-e29b-41d4-a716-446655440100",
    "subject_id": "550e8400-e29b-41d4-a716-446655440011",
    "first_test": 15,
    "second_test": 16,
    "exam": 48,
    "total": 79
  }
]
```

### Get Subject Scores
**GET** `/scores/subject/:subject_id`

Response (200 OK): Returns all scores for a specific subject

### Update Score
**PUT** `/scores/:id`

Request Body (all fields optional):
```json
{
  "first_test": 19,
  "second_test": 20,
  "exam": 58
}
```

Response (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440200",
  "student_id": "550e8400-e29b-41d4-a716-446655440100",
  "subject_id": "550e8400-e29b-41d4-a716-446655440010",
  "first_test": 19,
  "second_test": 20,
  "exam": 58,
  "total": 97
}
```

### Delete Score
**DELETE** `/scores/:id`

Response (204 No Content)

---

## 4. Dashboard Statistics

### Get Dashboard
**GET** `/dashboard`

Response (200 OK):
```json
{
  "total_students": 2,
  "total_subjects": 3,
  "best_performing_student": {
    "student_id": "550e8400-e29b-41d4-a716-446655440100",
    "student_name": "Alice Johnson",
    "average_score": 85.5,
    "grade": "A"
  },
  "worst_performing_student": {
    "student_id": "550e8400-e29b-41d4-a716-446655440101",
    "student_name": "Bob Smith",
    "average_score": 65.0,
    "grade": "C"
  },
  "class_averages": [
    {
      "class_id": "550e8400-e29b-41d4-a716-446655440000",
      "class_name": "Class 10-A",
      "average_score": 75.25,
      "total_students": 2
    }
  ]
}
```

---

## 5. Students Management (Existing)

### Create Student
**POST** `/students`

Request Body:
```json
{
  "name": "Alice Johnson",
  "class_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Get All Students
**GET** `/students`

### Update Student Scores
**PUT** `/students/:id/scores`

Request Body:
```json
{
  "term_scores": [85, 90, 88]
}
```

### Get Student Result
**GET** `/students/:id/result`

### Get Student Report
**GET** `/students/:id/report`

---

## Architecture & Structure

### Models (`src/models/`)
- `student.rs`: Student entity
- `class.rs`: Class entity with timestamps
- `subject.rs`: Subject entity
- `score.rs`: Score entity with grade calculation

### Database (`src/mock_database.rs`)
Thread-safe in-memory database with support for:
- Students management
- Classes management
- Subjects management
- Scores management
- Comprehensive query methods

### Routes (`src/routes/`)
- `health.rs`: Health check endpoint
- `students.rs`: Student CRUD operations
- `classes.rs`: Class management
- `subjects.rs`: Subject management
- `scores.rs`: Score management
- `dashboard.rs`: Dashboard statistics

### Services (`src/services/`)
- `grading.rs`: Grading utilities
- `grades.rs`: Grade calculation
- `dashboard.rs`: Dashboard statistics calculation

---

## Example Workflow

### 1. Create a Class
```bash
curl -X POST http://127.0.0.1:3000/classes \
  -H "Content-Type: application/json" \
  -d '{"name": "Class 10-A"}'
```

### 2. Create Subjects for the Class
```bash
curl -X POST http://127.0.0.1:3000/subjects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mathematics",
    "class_id": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

### 3. Create a Student
```bash
curl -X POST http://127.0.0.1:3000/students \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "class_id": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

### 4. Add Scores for the Student
```bash
curl -X POST http://127.0.0.1:3000/scores \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "550e8400-e29b-41d4-a716-446655440100",
    "subject_id": "550e8400-e29b-41d4-a716-446655440010",
    "first_test": 18,
    "second_test": 19,
    "exam": 55
  }'
```

### 5. Get Dashboard Statistics
```bash
curl http://127.0.0.1:3000/dashboard
```

---

## Technical Details

### Performance Features
- Thread-safe operations using `Arc<Mutex<HashMap>>`
- Efficient filtering and sorting
- Minimal memory overhead

### Extensibility
- Easy to migrate from MockDatabase to PostgreSQL
- Modular architecture supports adding new features
- Service layer allows business logic separation

### Error Handling
- Proper HTTP status codes (201, 204, 400, 404, 500)
- Descriptive error messages
- Request validation

---

## Notes
- All IDs are UUIDs (version 4)
- Timestamps use UTC format
- CORS is enabled for development
- Run server: `cargo run`
- Watch for changes: `cargo watch -x run`
