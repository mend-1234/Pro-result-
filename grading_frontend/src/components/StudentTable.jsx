import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

const getGradeColor = (grade) => {
  if (grade >= 90) return { bg: 'pro-green-light', text: 'pro-green', badge: 'A' }
  if (grade >= 80) return { bg: 'pro-blue-light', text: 'pro-blue', badge: 'B' }
  if (grade >= 70) return { bg: 'pro-yellow-light', text: 'pro-yellow', badge: 'C' }
  return { bg: 'pro-red-light', text: 'pro-red', badge: 'F' }
}

const GradeBadge = ({ grade, subject }) => {
  const colors = getGradeColor(grade)
  return (
    <div className={`bg-${colors.bg} px-3 py-2 rounded-lg flex items-center space-x-2`}>
      <span className={`text-${colors.text} font-bold text-lg`}>{grade}%</span>
      <span className={`text-${colors.text} text-sm font-semibold`}>{colors.badge}</span>
    </div>
  )
}

export default function StudentTable() {
  const [students] = React.useState([
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.j@school.edu',
      grades: { math: 92, english: 88, science: 95, history: 87 },
      average: 90.5,
      trend: 'up'
    },
    {
      id: 2,
      name: 'Michael Chen',
      email: 'mchen@school.edu',
      grades: { math: 85, english: 91, science: 78, history: 88 },
      average: 85.5,
      trend: 'up'
    },
    {
      id: 3,
      name: 'Emma Williams',
      email: 'emma.w@school.edu',
      grades: { math: 78, english: 82, science: 75, history: 80 },
      average: 78.75,
      trend: 'down'
    },
    {
      id: 4,
      name: 'James Rodriguez',
      email: 'jrodriguez@school.edu',
      grades: { math: 88, english: 85, science: 92, history: 90 },
      average: 88.75,
      trend: 'up'
    },
    {
      id: 5,
      name: 'Olivia Taylor',
      email: 'otaylor@school.edu',
      grades: { math: 95, english: 93, science: 91, history: 94 },
      average: 93.25,
      trend: 'up'
    },
  ])

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Student Name</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Email</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Math</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">English</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Science</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">History</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Average</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.map((student) => (
              <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{student.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{student.email}</td>
                <td className="px-6 py-4 text-center">
                  <GradeBadge grade={student.grades.math} />
                </td>
                <td className="px-6 py-4 text-center">
                  <GradeBadge grade={student.grades.english} />
                </td>
                <td className="px-6 py-4 text-center">
                  <GradeBadge grade={student.grades.science} />
                </td>
                <td className="px-6 py-4 text-center">
                  <GradeBadge grade={student.grades.history} />
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="inline-block bg-pro-blue-light px-3 py-2 rounded-lg">
                    <span className="text-pro-blue font-bold">{student.average.toFixed(1)}%</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  {student.trend === 'up' ? (
                    <TrendingUp className="w-5 h-5 text-pro-green mx-auto" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-pro-yellow mx-auto" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
