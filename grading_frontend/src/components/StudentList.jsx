import React, { useState, useEffect } from 'react'
import { Users, AlertCircle, Loader, Edit2 } from 'lucide-react'

/**
 * StudentList Component
 * Displays a list of all students with their scores and status
 * 
 * Fetches from: GET http://127.0.0.1:3000/students
 * Displays each student's name, class_id, and average score
 */
export default function StudentList({ onUpdateStudent, onRefresh }) {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedStudent, setSelectedStudent] = useState(null)

  // Fetch students from API
  useEffect(() => {
    fetchStudents()
  }, [onRefresh])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // API call to fetch all students
      const response = await fetch('http://127.0.0.1:3000/students')
      
      if (!response.ok) {
        throw new Error(`Failed to fetch students: ${response.statusText}`)
      }
      
      const data = await response.json()
      setStudents(data)
    } catch (err) {
      console.error('Error fetching students:', err)
      setError(err.message)
      setStudents([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-700'
    if (score >= 70) return 'bg-blue-100 text-blue-700'
    if (score >= 60) return 'bg-yellow-100 text-yellow-700'
    return 'bg-red-100 text-red-700'
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50'
    if (score >= 70) return 'text-blue-600 bg-blue-50'
    if (score >= 60) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  const getGradeLabel = (score) => {
    if (score >= 70) return 'A'
    if (score >= 60) return 'B'
    if (score >= 50) return 'C'
    if (score >= 45) return 'D'
    return 'F'
  }

  const calculateAverage = (termScores) => {
    if (!termScores || termScores.length === 0) return 0
    return (termScores.reduce((a, b) => a + b, 0) / termScores.length).toFixed(1)
  }

  const handleUpdateClick = (student) => {
    setSelectedStudent(student)
    onUpdateStudent(student)
  }

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Student List
          </h3>
          <p className="text-gray-600 text-sm mt-2">
            {loading ? 'Loading...' : `Total students: ${students.length}`}
          </p>
        </div>
        <button
          onClick={fetchStudents}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="p-6 bg-red-50 border-b border-red-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 font-semibold">Error loading students</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader className="w-12 h-12 text-blue-400 animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Loading students...</p>
        </div>
      )}

      {!loading && students.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-400 mb-4" />
          <p className="text-gray-600 font-medium">No students added yet</p>
          <p className="text-gray-500 text-sm mt-1">Add a student using the form to get started</p>
        </div>
      )}

      {!loading && students.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Class ID</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">Scores</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">Avg Score</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student) => {
                const avgScore = calculateAverage(student.term_scores)
                return (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{student.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {student.class_id.slice(0, 8)}...
                    </td>
                    <td className="px-6 py-4 text-center text-sm">
                      <span className="text-gray-600">
                        {student.term_scores.length === 0 ? 'No scores' : `${student.term_scores.length} scores`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-lg font-semibold text-sm inline-block ${getScoreColor(avgScore)}`}>
                        {avgScore}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize inline-block ${getStatusColor(avgScore)}`}>
                        Grade {getGradeLabel(avgScore)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-sm">
                      <button
                        onClick={() => handleUpdateClick(student)}
                        className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        Update Scores
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
