import React, { useState, useEffect } from 'react'
import { FileText, BarChart3, AlertCircle, Loader } from 'lucide-react'

/**
 * StudentReport Component
 * Displays detailed report for individual students
 * 
 * Fetches from: GET http://127.0.0.1:3000/students/:id/report
 * Response: { id, name, scores, average, grade }
 * Shows comprehensive student performance information
 */
export default function StudentReport({ studentId }) {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch student report when studentId changes
  useEffect(() => {
    if (!studentId) return

    const fetchReport = async () => {
      try {
        setLoading(true)
        setError(null)

        // API call to fetch student report
        const response = await fetch(`http://127.0.0.1:3000/students/${studentId}/report`)

        if (!response.ok) {
          throw new Error(`Failed to fetch report: ${response.statusText}`)
        }

        const data = await response.json()
        setReport(data)
      } catch (err) {
        console.error('Error fetching student report:', err)
        setError(err.message)
        setReport(null)
      } finally {
        setLoading(false)
      }
    }

    fetchReport()
  }, [studentId])

  const getGradeColor = (grade) => {
    const gradeValue = parseInt(grade)
    if (gradeValue >= 70) return 'text-green-600'
    if (gradeValue >= 60) return 'text-blue-600'
    if (gradeValue >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getProgressBarColor = (score) => {
    if (score >= 80) return 'bg-green-500'
    if (score >= 70) return 'bg-blue-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  if (!studentId) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <p className="text-gray-600 text-center py-8">Select a student to view their report</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 flex flex-col items-center justify-center py-12">
        <Loader className="w-12 h-12 text-blue-400 animate-spin mb-4" />
        <p className="text-gray-600 font-medium">Loading student report...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 font-semibold">Error loading report</p>
            <p className="text-red-600 text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <p className="text-gray-600 text-center py-8">No report data available</p>
      </div>
    )
  }

  const total = report.scores.reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-6">
      {/* Student Header */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-6 h-6 text-purple-500" />
              Student Report
            </h3>
            <p className="text-gray-600 mt-2 text-lg font-semibold">{report.name}</p>
          </div>
          <button className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors text-sm font-semibold">
            📥 Export PDF
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-gray-600 text-xs uppercase font-semibold mb-1">Student ID</p>
            <p className="text-lg font-bold text-gray-900">{report.id.slice(0, 8)}...</p>
          </div>
          <div>
            <p className="text-gray-600 text-xs uppercase font-semibold mb-1">Grade</p>
            <p className={`text-lg font-bold ${getGradeColor(report.grade)}`}>{report.grade}</p>
          </div>
          <div>
            <p className="text-gray-600 text-xs uppercase font-semibold mb-1">Average Score</p>
            <p className="text-lg font-bold text-blue-600">{report.average.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-gray-600 text-xs uppercase font-semibold mb-1">Total Score</p>
            <p className="text-lg font-bold text-green-600">{total}</p>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-orange-500" />
          Score Breakdown
        </h4>

        {report.scores.length === 0 ? (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
            <p className="text-blue-700 text-sm font-semibold">No scores recorded yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {report.scores.map((score, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:shadow-md transition-shadow">
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Score {idx + 1}</p>
                </div>
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getProgressBarColor(score)}`}
                      style={{ width: `${score}%` }}
                    ></div>
                  </div>
                  <span className="font-bold text-gray-900 w-16 text-right text-lg">{score}%</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary Statistics */}
        {report.scores.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="text-center">
              <p className="text-blue-600 text-xs uppercase font-semibold mb-1">Highest</p>
              <p className="text-2xl font-bold text-blue-600">{Math.max(...report.scores)}%</p>
            </div>
            <div className="text-center">
              <p className="text-blue-600 text-xs uppercase font-semibold mb-1">Lowest</p>
              <p className="text-2xl font-bold text-blue-600">{Math.min(...report.scores)}%</p>
            </div>
            <div className="text-center">
              <p className="text-blue-600 text-xs uppercase font-semibold mb-1">Average</p>
              <p className="text-2xl font-bold text-blue-600">{report.average.toFixed(1)}%</p>
            </div>
          </div>
        )}
      </div>

      {/* Grade Summary */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <h4 className="text-lg font-bold text-gray-900 mb-4">Overall Grade</h4>
        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
          <div>
            <p className="text-gray-600 text-sm font-semibold mb-2">Final Grade</p>
            <p className={`text-5xl font-bold ${getGradeColor(report.grade)}`}>{report.grade}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600 text-sm font-semibold mb-2">Performance</p>
            <p className="text-2xl font-bold text-gray-900">{report.average.toFixed(1)}%</p>
            <p className="text-xs text-gray-500 mt-1">
              {report.average >= 80 ? '✓ Excellent' : report.average >= 70 ? '✓ Good' : report.average >= 60 ? '→ Average' : '⚠ Needs Help'}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-center">
        <p className="text-gray-600 text-xs">Report generated on {new Date().toLocaleDateString()}</p>
      </div>
    </div>
  )
}
