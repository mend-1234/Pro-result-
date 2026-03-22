import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ClipboardList, Plus, AlertCircle, CheckCircle, Save } from 'lucide-react'
import { fetchClasses, fetchStudentsByClass, fetchSubjectsByClass, createScore, updateScore, fetchScores } from '../api'

export default function Scores() {
  const { classId } = useParams()
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [existingScores, setExistingScores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [selectedClass, setSelectedClass] = useState(classId || '')
  const [scores, setScores] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadClasses()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      loadDataForClass(selectedClass)
    }
  }, [selectedClass])

  const loadClasses = async () => {
    try {
      const data = await fetchClasses()
      setClasses(data)
    } catch (err) {
      console.error('Error loading classes:', err)
    }
  }

  const loadDataForClass = async (classId) => {
    try {
      setLoading(true)
      
      // Load students for selected class
      const studentsData = await fetchStudentsByClass(classId)
      const sortedStudents = Array.isArray(studentsData) ? studentsData.sort((a, b) => a.name.localeCompare(b.name)) : []
      setStudents(sortedStudents)
      
      // Load subjects for selected class
      const subjectsData = await fetchSubjectsByClass(classId)
      const sortedSubjects = Array.isArray(subjectsData) ? subjectsData : []
      setSubjects(sortedSubjects)
      
      // Load existing scores
      const scoresData = await fetchScores()
      const allScores = Array.isArray(scoresData) ? scoresData : []
      const classScores = allScores.filter(s => s.class_id === classId)
      setExistingScores(classScores)
      
      // Initialize scores object
      const initialScores = {}
      sortedStudents.forEach(student => {
        initialScores[student.id] = {}
        sortedSubjects.forEach(subject => {
          const existing = classScores.find(s => s.student_id === student.id && s.subject_id === subject.id)
          if (existing) {
            initialScores[student.id][subject.id] = {
              first_test: existing.first_test,
              second_test: existing.second_test,
              exam: existing.exam,
              scoreId: existing.id
            }
          } else {
            initialScores[student.id][subject.id] = {
              first_test: '',
              second_test: '',
              exam: '',
              scoreId: null
            }
          }
        })
      })
      setScores(initialScores)
      setError(null)
    } catch (err) {
      console.error('Error loading data:', err)
      setError('Failed to load data')
      setStudents([])
      setSubjects([])
      setExistingScores([])
    } finally {
      setLoading(false)
    }
  }

  const handleScoreChange = (studentId, subjectId, field, value) => {
    setScores(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [subjectId]: {
          ...prev[studentId][subjectId],
          [field]: value
        }
      }
    }))
  }

  const handleSave = async (studentId, subjectId) => {
    const scoreData = scores[studentId][subjectId]
    const first_test = parseInt(scoreData.first_test) || 0
    const second_test = parseInt(scoreData.second_test) || 0
    const exam = parseInt(scoreData.exam) || 0

    try {
      setSubmitting(true)
      
      if (scoreData.scoreId) {
        // Update existing score
        await updateScore(scoreData.scoreId, { first_test, second_test, exam })
      } else {
        // Create new score
        await createScore({
          student_id: studentId,
          subject_id: subjectId,
          first_test,
          second_test,
          exam
        })
      }
      
      setSuccess(`Scores saved for ${students.find(s => s.id === studentId)?.name}`)
      loadDataForClass(selectedClass)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Error saving score:', err)
      setError('Failed to save score')
    } finally {
      setSubmitting(false)
    }
  }

  const getExistingScore = (studentId, subjectId) => {
    return scores[studentId]?.[subjectId]
  }

  if (loading && selectedClass) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <ClipboardList className="w-8 h-8 text-orange-600" />
          Score Entry
        </h1>
        <p className="text-gray-600 mt-1">Enter test and exam scores for students</p>
      </div>

      {/* Class Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Class</label>
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        >
          <option value="">Select a class...</option>
          {classes.map((cls) => (
            <option key={cls.id} value={cls.id}>{cls.name}</option>
          ))}
        </select>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700">
          <CheckCircle className="w-5 h-5" />
          {success}
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Score Entry Table */}
      {!selectedClass ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
          <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Class</h3>
          <p className="text-gray-500">Choose a class to enter scores</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
          <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Students</h3>
          <p className="text-gray-500 mb-4">Add students to this class first</p>
          <Link to={`/students/${selectedClass}`} className="text-orange-600 font-medium hover:underline">
            Add Students →
          </Link>
        </div>
      ) : subjects.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
          <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Subjects</h3>
          <p className="text-gray-500 mb-4">Add subjects to this class first</p>
          <Link to={`/subjects/${selectedClass}`} className="text-orange-600 font-medium hover:underline">
            Add Subjects →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase sticky left-0 bg-gray-50">Student</th>
                  {subjects.map(subject => (
                    <th key={subject.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase min-w-[200px]">
                      <div>{subject.name}</div>
                      <div className="text-gray-400 font-normal text-[10px] mt-1">Test1 | Test2 | Exam</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 sticky left-0 bg-white">
                      {student.name}
                    </td>
                    {subjects.map((subject) => {
                      const scoreData = getExistingScore(student.id, subject.id) || {}
                      return (
                        <td key={subject.id} className="px-2 py-2">
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={scoreData.first_test || ''}
                              onChange={(e) => handleScoreChange(student.id, subject.id, 'first_test', e.target.value)}
                              placeholder="T1"
                              className="w-14 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={scoreData.second_test || ''}
                              onChange={(e) => handleScoreChange(student.id, subject.id, 'second_test', e.target.value)}
                              placeholder="T2"
                              className="w-14 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={scoreData.exam || ''}
                              onChange={(e) => handleScoreChange(student.id, subject.id, 'exam', e.target.value)}
                              placeholder="EX"
                              className="w-14 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                            />
                            <button
                              onClick={() => handleSave(student.id, subject.id)}
                              disabled={submitting}
                              className="p-1 text-orange-600 hover:bg-orange-50 rounded"
                              title="Save"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Instructions */}
      {selectedClass && !loading && (
        <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-100">
          <h4 className="font-semibold text-blue-900 mb-2">Score Entry Instructions</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Enter scores for Test 1, Test 2, and Exam for each student-subject combination</li>
            <li>• Scores should be between 0 and 100</li>
            <li>• Click the save button (💾) to save each score entry</li>
            <li>• Total = Test 1 + Test 2 + Exam</li>
          </ul>
        </div>
      )}
    </div>
  )
}
