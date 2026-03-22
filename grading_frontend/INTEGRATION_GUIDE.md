# Frontend + Backend Integration Guide

## Overview

This document describes how the React frontend integrates with the Rust backend API for the Pro Results grading system.

## Backend API Details

**Base URL:** `http://127.0.0.1:3000`

### Health Check
- **Endpoint:** `GET /health`
- **Purpose:** Verify backend is running
- **Response:** Status code 200 if healthy

### Student Endpoints

#### 1. Get All Students
```
GET /students
Response: Array<Student>
{
  "id": "uuid",
  "name": "string",
  "class_id": "uuid",
  "term_scores": [int]
}
```

#### 2. Create Student
```
POST /students
Request: {
  "name": "string",
  "class_id": "uuid"
}
Response: Student (as above)
Status: 201 Created
```

#### 3. Update Student Scores
```
PUT /students/{id}/scores
Request: {
  "term_scores": [int, int, ...]
}
Response: Student (updated)
Status: 200 OK
```

#### 4. Get Student Result
```
GET /students/{id}/result
Response: {
  "id": "uuid",
  "term_scores": [int],
  "total": int,
  "average": float
}
```

#### 5. Get Student Report
```
GET /students/{id}/report
Response: {
  "id": "uuid",
  "name": "string",
  "scores": [int],
  "average": float,
  "grade": "A|B|C|D|F"
}
```

## Frontend Component Integration

### 1. Dashboard Component
**File:** `src/components/Dashboard.jsx`

- Fetches from `GET /students`
- Calculates:
  - Total students
  - Average score across all students
  - Number of active classes
- Shows loading and error states
- Auto-refreshes on component mount

**Usage in Home.jsx:**
```jsx
<Dashboard key={`dashboard-${refreshTrigger}`} />
```

### 2. StudentList Component
**File:** `src/components/StudentList.jsx`

- Fetches from `GET /students`
- Displays student table with:
  - Student name
  - Class ID (shortened)
  - Number of scores
  - Average score with color coding
  - Grade label (A-F)
  - Update button for scores
- Includes refresh button
- Shows loading/error states

**Key Props:**
- `onUpdateStudent(student)` - Called when user clicks "Update Scores"
- `onRefresh` - Trigger to refresh data

### 3. AddStudentForm Component
**File:** `src/components/AddStudentForm.jsx`

- Posts to `POST /students`
- Form fields:
  - Full Name (required, min 2 chars)
  - Class ID (required, from dropdown)
- Validation before submit
- Success/error messages
- Calls `onStudentAdded(newStudent)` on success

**Usage in Home.jsx:**
```jsx
<AddStudentForm onStudentAdded={handleStudentAdded} />
```

### 4. UpdateScoresForm Component
**File:** `src/components/UpdateScoresForm.jsx`

- Puts to `PUT /students/:id/scores`
- Features:
  - Add multiple scores dynamically
  - Remove individual scores
  - Shows total and average
  - Complete score replacement (replaces all existing scores)
- Requires `student` prop
- Calls `onUpdateComplete(updatedStudent)` on success

**Usage in Home.jsx:**
```jsx
{showUpdateForm && (
  <UpdateScoresForm 
    student={selectedStudent}
    onClose={handleCloseUpdateForm}
    onUpdateComplete={handleUpdateComplete}
  />
)}
```

### 5. StudentReport Component
**File:** `src/components/StudentReport.jsx`

- Fetches from `GET /students/:id/report`
- Displays:
  - Student info (ID, name, grade)
  - Score breakdown with progress bars
  - Summary statistics (highest, lowest, average)
  - Overall grade with performance indicator
- Requires `studentId` prop
- Shows loading/error states

**Usage Example:**
```jsx
<StudentReport studentId={selectedStudentId} />
```

## State Management (Home.jsx)

The `Home.jsx` component manages the overall state flow:

```jsx
const [refreshTrigger, setRefreshTrigger] = useState(0)
const [selectedStudent, setSelectedStudent] = useState(null)
const [showUpdateForm, setShowUpdateForm] = useState(false)
```

### State Flow Diagram

```
User Adds Student (AddStudentForm)
    ↓
onStudentAdded() called
    ↓
refreshTrigger incremented
    ↓
Dashboard & StudentList re-fetch data
    ↓

---

User Clicks "Update Scores" (StudentList)
    ↓
onUpdateStudent() called
    ↓
selectedStudent set
    ↓
showUpdateForm = true
    ↓
UpdateScoresForm renders with student data
    ↓
User submits scores
    ↓
onUpdateComplete() called
    ↓
refreshTrigger incremented
    ↓
Dashboard & StudentList re-fetch data
```

## API Integration Layer (api.js)

Centralized API utilities in `src/api.js`:

```javascript
import { fetchStudents, createStudent, updateStudentScores } from './api'

// Fetch students
const students = await fetchStudents()

// Create student
const newStudent = await createStudent({ name: 'John', class_id: 'uuid' })

// Update scores
const updated = await updateStudentScores(studentId, [85, 90, 78])
```

## Error Handling

All components implement consistent error handling:

1. **Try-Catch Blocks:** Wrap all API calls
2. **State Management:** Track `error` and `success` states
3. **UI Feedback:** Show error banners with messages
4. **Recovery:** Allow retry actions

```jsx
try {
  const response = await fetch(endpoint)
  if (!response.ok) throw new Error(...)
  const data = await response.json()
  // Handle success
} catch (err) {
  setError(err.message)
  console.error('Error:', err)
} finally {
  setLoading(false)
}
```

## Loading States

ComponentLoading indicators:
- **Dashboard:** Placeholder spinners on stat cards
- **StudentList:** "Loading..." message with spinner
- **Forms:** Disabled buttons with loading spinner
- **Report:** Full component spinner while fetching

## Adding New Features

### Example: Add Student Status Feature

1. **Backend:** Add status field to Student model
2. **API Response:** Include status in GET /students response
3. **StudentList:** Display status badge
4. **Filtering:** Add filter by status

```jsx
// In StudentList.jsx
const handleFilterByStatus = (status) => {
  const filtered = students.filter(s => s.status === status)
  // Update display
}
```

### Example: Add PDF Export

1. **Backend (Optional):** Add export endpoint or use frontend library
2. **StudentReport:** Add export button
3. **Dependencies:** Install pdf library (jspdf, react-pdf)
4. **Implementation:**
   ```jsx
   const handleExportPDF = () => {
     // Convert report to PDF and download
   }
   ```

## Deployment Checklist

- [ ] Backend running on correct port (3000)
- [ ] CORS enabled on backend (already configured)
- [ ] Frontend points to correct backend URL
- [ ] All API endpoints tested
- [ ] Error messages user-friendly
- [ ] Loading states working
- [ ] Form validation complete
- [ ] No console errors

## Testing API Calls

### Using cURL:
```bash
# Get students
curl http://127.0.0.1:3000/students

# Create student
curl -X POST http://127.0.0.1:3000/students \
  -H "Content-Type: application/json" \
  -d '{"name":"John","class_id":"123e4567-e89b-12d3-a456-426614174000"}'

# Update scores
curl -X PUT http://127.0.0.1:3000/students/{id}/scores \
  -H "Content-Type: application/json" \
  -d '{"term_scores":[85,90,78]}'
```

### Using Browser DevTools:
1. Open Console tab
2. Check Network tab for API requests
3. Inspect request/response bodies

## Future Enhancements

- [ ] Implement pagination in StudentList
- [ ] Add search/filter functionality
- [ ] Student detail page with reports
- [ ] Attendance tracking
- [ ] Teacher remarks/comments
- [ ] Parent/student portals
- [ ] Grade analytics and charts
- [ ] CSV/Excel import/export
- [ ] Real-time notifications
- [ ] User authentication

## Troubleshooting

### "Backend API Unavailable" Message
- Check if Rust backend is running: `npm run dev` in grading_backend
- Verify backend is on port 3000
- Check browser console for network errors

### "Student not found" Error
- Verify student ID is correct UUID format
- Check student exists in backend database
- Try refreshing the page

### Form Validation Issues
- Check input field validation rules
- Review error messages in console
- Ensure all required fields are filled

### CORS Errors
- Backend has `CorsLayer::permissive()` enabled
- If issues persist, check Access-Control headers in response

## Support

For issues or questions:
1. Check the console for error messages
2. Verify backend API status
3. Review this integration guide
4. Check code comments in components
