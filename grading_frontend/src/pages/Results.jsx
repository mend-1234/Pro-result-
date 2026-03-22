import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BarChart3, Award, TrendingUp, TrendingDown, FileText, Download, AlertCircle } from 'lucide-react'
import { fetchClasses, fetchClassRanking, fetchBestStudent, fetchWorstStudent, fetchStudentsByClass, fetchSubjectsByClass, fetchScores } from '../api'

export default function Results() {
  const { classId } = useParams()
  const [classes, setClasses] = useState([])
  const [ranking, setRanking] = useState(null)
  const [bestStudent, setBestStudent] = useState(null)
  const [worstStudent, setWorstStudent] = useState(null)
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedClass, setSelectedClass] = useState(classId || '')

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
      
      // Load ranking data
      try {
        const rankingData = await fetchClassRanking(classId)
        setRanking(rankingData)
      } catch (e) {
        setRanking(null)
      }

      // Load best student
      try {
        const best = await fetchBestStudent(classId)
        setBestStudent(best)
      } catch (e) {
        setBestStudent(null)
      }

      // Load worst student
      try {
        const worst = await fetchWorstStudent(classId)
        setWorstStudent(worst)
      } catch (e) {
        setWorstStudent(null)
      }

      // Load students
      const studentsData = await fetchStudentsByClass(classId)
      setStudents(Array.isArray(studentsData) ? studentsData.sort((a, b) => a.name.localeCompare(b.name)) : [])

      // Load subjects
      const subjectsData = await fetchSubjectsByClass(classId)
      setSubjects(Array.isArray(subjectsData) ? subjectsData : [])

      // Load scores
      const scoresData = await fetchScores()
      const allScores = Array.isArray(scoresData) ? scoresData : []
      const classScores = allScores.filter(s => s.class_id === classId)
      setScores(classScores)

      setError(null)
    } catch (err) {
      console.error('Error loading data:', err)
      setError('Failed to load results')
      setStudents([])
      setSubjects([])
      setScores([])
    } finally {
      setLoading(false)
    }
  }

  // Calculate student results with subjects
  const getStudentResults = () => {
    return students.map(student => {
      const studentScores = scores.filter(s => s.student_id === student.id)
      const subjectResults = subjects.map(subject => {
        const score = studentScores.find(s => s.subject_id === subject.id)
        return {
          subject: subject.name,
          first_test: score?.first_test || 0,
          second_test: score?.second_test || 0,
          exam: score?.exam || 0,
          total: score?.total || 0
        }
      })

      const totalScore = subjectResults.reduce((sum, s) => sum + s.total, 0)
      const average = subjects.length > 0 ? totalScore / subjects.length : 0

      return {
        student,
        subjectResults,
        totalScore,
        average
      }
    }).sort((a, b) => b.average - a.average)
  }

  // Generate PDF report for a single student
  const generateStudentReport = (studentResult) => {
    const { student, subjectResults, totalScore, average } = studentResult
    
    let report = `
===============================================
           STUDENT REPORT CARD
===============================================

Student Name: ${student.name}
Student ID: ${student.id}
Class: ${selectedClass ? classes.find(c => c.id === selectedClass)?.name : 'N/A'}
Generated: ${new Date().toLocaleDateString()}

-----------------------------------------------
SUBJECT-WISE SCORES
-----------------------------------------------
`
    
    subjectResults.forEach(s => {
      report += `${s.subject.padEnd(15)} | Test1: ${String(s.first_test).padStart(3)} | Test2: ${String(s.second_test).padStart(3)} | Exam: ${String(s.exam).padStart(3)} | Total: ${String(s.total).padStart(3)}\n`
    })

    report += `
-----------------------------------------------
SUMMARY
-----------------------------------------------
Total Score: ${totalScore}
Average Score: ${average.toFixed(2)}%
Position: ${getStudentResults().findIndex(r => r.student.id === student.id) + 1} out of ${students.length}

===============================================
`
    return report
  }

  // Download student report
  const downloadStudentReport = (studentResult) => {
    const report = generateStudentReport(studentResult)
    const blob = new Blob([report], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${studentResult.student.name}_report.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Generate full class report
  const generateClassReport = () => {
    const studentResults = getStudentResults()
    const className = classes.find(c => c.id === selectedClass)?.name || 'Unknown Class'

    let report = `
===============================================
        CLASS RESULT REPORT
===============================================

Class: ${className}
Generated: ${new Date().toLocaleDateString()}
Total Students: ${students.length}
Total Subjects: ${subjects.length}

-----------------------------------------------
CLASS AVERAGE: ${ranking?.class_average?.toFixed(2) || 'N/A'}%
-----------------------------------------------

`
    
    studentResults.forEach((result, index) => {
      report += `${String(index + 1).padStart(2)}. ${result.student.name.padEnd(20)} - Average: ${result.average.toFixed(2)}%\n`
    })

    report += `
===============================================
`
    return report
  }

  // Download class report
  const downloadClassReport = () => {
    const report = generateClassReport()
    const className = classes.find(c => c.id === selectedClass)?.name || 'class'
    const blob = new Blob([report], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${className}_results.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const studentResults = getStudentResults()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            Results & Rankings
          </h1>
          <p className="text-gray-600 mt-1">View student rankings and generate reports</p>
        </div>
        {selectedClass && (
          <button
            onClick={downloadClassReport}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            Export Class Report
          </button>
        )}
      </div>

      {/* Class Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Class</label>
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        >
          <option value="">Select a class...</option>
          {classes.map((cls) => (
            <option key={cls.id} value={cls.id}>{cls.name}</option>
          ))}
        </select>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Results */}
      {!selectedClass ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
          <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Class</h3>
          <p className="text-gray-500">Choose a class to view results</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
          <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Students</h3>
          <p className="text-gray-500 mb-4">Add students to this class first</p>
          <Link to={`/students/${selectedClass}`} className="text-indigo-600 font-medium hover:underline">
            Add Students →
          </Link>
        </div>
      ) : (
        <>
          {/* Class Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Class Average */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-indigo-100 p-2 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Class Average</h3>
              </div>
              <p className="text-3xl font-bold text-indigo-600">
                {ranking?.class_average?.toFixed(2) || '0.00'}%
              </p>
            </div>

            {/* Best Student */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Award className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Best Student</h3>
              </div>
              {bestStudent ? (
                <>
                  <p className="text-xl font-bold text-green-600">{bestStudent.student_name}</p>
                  <p className="text-sm text-gray-500">{bestStudent.average_score.toFixed(2)}% average</p>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>

            {/* Worst Student */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <TrendingDown className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Needs Support</h3>
              </div>
              {worstStudent ? (
                <>
                  <p className="text-xl font-bold text-orange-600">{worstStudent.student_name}</p>
                  <p className="text-sm text-gray-500">{worstStudent.average_score.toFixed(2)}% average</p>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>
          </div>

          {/* Rankings Table */}
          <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Student Rankings</h2>
              <p className="text-gray-500 text-sm mt-1">Students ranked by average score</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Position</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Student</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Total Score</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Average</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Grade</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {studentResults.map((result, index) => {
                    const getGrade = (avg) => {
                      if (avg >= 70) return 'A'
                      if (avg >= 60) return 'B'
                      if (avg >= 50) return 'C'
                      if (avg >= 45) return 'D'
                      return 'F'
                    }

                    const getGradeColor = (avg) => {
                      if (avg >= 70) return 'bg-green-100 text-green-700'
                      if (avg >= 60) return 'bg-blue-100 text-blue-700'
                      if (avg >= 50) return 'bg-yellow-100 text-yellow-700'
                      return 'bg-red-100 text-red-700'
                    }

                    return (
                      <tr key={result.student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-center">
                          {index + 1 <= 3 ? (
                            <span className="text-2xl">
                              {index + 1 === 1 ? '🥇' : index + 1 === 2 ? '🥈' : '🥉'}
                            </span>
                          ) : (
                            <span className="text-gray-600 font-medium">#{index + 1}</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              index + 1 === 1 ? 'bg-yellow-100' : 
                              index + 1 === 2 ? 'bg-gray-100' : 
                              index + 1 === 3 ? 'bg-orange-100' : 'bg-indigo-100'
                            }`}>
                              <span className={`font-semibold ${
                                index + 1 === 1 ? 'text-yellow-600' : 
                                index + 1 === 2 ? 'text-gray-600' : 
                                index + 1 === 3 ? 'text-orange-600' : 'text-indigo-600'
                              }`}>
                                {result.student.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                            <span className="font-medium text-gray-900">{result.student.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-gray-600">
                          {result.totalScore}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-semibold text-indigo-600">{result.average.toFixed(2)}%</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${getGradeColor(result.average)}`}>
                            {getGrade(result.average)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => downloadStudentReport(result)}
                            className="text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded-lg inline-flex items-center gap-1 text-sm"
                          >
                            <FileText className="w-4 h-4" />
                            Report
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
