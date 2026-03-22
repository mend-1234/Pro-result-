import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:3000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============ SCHOOL API ============

// Get all schools
export const fetchSchools = async () => {
  const response = await api.get('/schools');
  return response.data;
};

// Get single school
export const fetchSchool = async (schoolId) => {
  const response = await api.get(`/schools/${schoolId}`);
  return response.data;
};

// Create school
export const createSchool = async (schoolData) => {
  const response = await api.post('/schools', schoolData);
  return response.data;
};

// Delete school
export const deleteSchool = async (schoolId) => {
  const response = await api.delete(`/schools/${schoolId}`);
  return response.data;
};

// ============ CLASSES API ============

// Get all classes
export const fetchClasses = async () => {
  const response = await api.get('/classes');
  return response.data;
};

// Get classes by school
export const fetchClassesBySchool = async (schoolId) => {
  const response = await api.get(`/classes/school/${schoolId}`);
  return response.data;
};

// Create class
export const createClass = async (classData) => {
  const response = await api.post('/classes', classData);
  return response.data;
};

// Delete class
export const deleteClass = async (classId) => {
  const response = await api.delete(`/classes/${classId}`);
  return response.data;
};

// ============ STUDENTS API ============

// Get all students
export const fetchStudents = async () => {
  const response = await api.get('/students');
  return response.data;
};

// Get students by class (alphabetically sorted)
export const fetchStudentsByClass = async (classId) => {
  const response = await api.get(`/students/class/${classId}`);
  return response.data;
};

// Get single student
export const fetchStudent = async (studentId) => {
  const response = await api.get(`/students/${studentId}`);
  return response.data;
};

// Create student
export const createStudent = async (studentData) => {
  const response = await api.post('/students', studentData);
  return response.data;
};

// Update student scores
export const updateStudentScores = async (studentId, scores) => {
  const response = await api.put(`/students/${studentId}/scores`, { term_scores: scores });
  return response.data;
};

// Delete student
export const deleteStudent = async (studentId) => {
  const response = await api.delete(`/students/${studentId}`);
  return response.data;
};

// Get student result
export const fetchStudentResult = async (studentId) => {
  const response = await api.get(`/students/${studentId}/result`);
  return response.data;
};

// Get student report (PDF)
export const fetchStudentReport = async (studentId) => {
  const response = await api.get(`/students/${studentId}/report/pdf`);
  return response.data;
};

// ============ SUBJECTS API ============

// Get all subjects
export const fetchSubjects = async () => {
  const response = await api.get('/subjects');
  return response.data;
};

// Get subjects by class
export const fetchSubjectsByClass = async (classId) => {
  const response = await api.get(`/subjects/class/${classId}`);
  return response.data;
};

// Create subject
export const createSubject = async (subjectData) => {
  const response = await api.post('/subjects', subjectData);
  return response.data;
};

// Delete subject
export const deleteSubject = async (subjectId) => {
  const response = await api.delete(`/subjects/${subjectId}`);
  return response.data;
};

// ============ SCORES API ============

// Get all scores
export const fetchScores = async () => {
  const response = await api.get('/scores');
  return response.data;
};

// Get student scores
export const fetchStudentScores = async (studentId) => {
  const response = await api.get(`/scores/student/${studentId}`);
  return response.data;
};

// Get subject scores
export const fetchSubjectScores = async (subjectId) => {
  const response = await api.get(`/scores/subject/${subjectId}`);
  return response.data;
};

// Create score
export const createScore = async (scoreData) => {
  const response = await api.post('/scores', scoreData);
  return response.data;
};

// Update score
export const updateScore = async (scoreId, scoreData) => {
  const response = await api.put(`/scores/${scoreId}`, scoreData);
  return response.data;
};

// Delete score
export const deleteScore = async (scoreId) => {
  const response = await api.delete(`/scores/${scoreId}`);
  return response.data;
};

// ============ RANKING API ============

// Get class ranking
export const fetchClassRanking = async (classId) => {
  const response = await api.get(`/ranking/class/${classId}`);
  return response.data;
};

// Get best student in class
export const fetchBestStudent = async (classId) => {
  const response = await api.get(`/ranking/class/${classId}/best`);
  return response.data;
};

// Get worst student in class
export const fetchWorstStudent = async (classId) => {
  const response = await api.get(`/ranking/class/${classId}/worst`);
  return response.data;
};

// ============ DASHBOARD API ============

// Get dashboard stats
export const fetchDashboardStats = async () => {
  const response = await api.get('/dashboard');
  return response.data;
};

// ============ GRADING CONFIG API ============

// Get grading config
export const fetchGradingConfig = async (schoolId) => {
  const response = await api.get(`/grading/config?school_id=${schoolId}`);
  return response.data;
};

// Create grading config
export const createGradingConfig = async (configData) => {
  const response = await api.post('/grading/config', configData);
  return response.data;
};

// Update grading config
export const updateGradingConfig = async (schoolId, configData) => {
  const response = await api.put(`/grading/config/${schoolId}`, configData);
  return response.data;
};

// ============ HEALTH CHECK ============

// Check API health
export const checkApiHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch (error) {
    return false;
  }
};

export default api;
