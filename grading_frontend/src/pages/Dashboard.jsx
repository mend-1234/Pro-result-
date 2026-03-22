import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, GraduationCap, Building2, TrendingUp, TrendingDown, ArrowRight, Plus } from 'lucide-react'
import { fetchDashboardStats } from '../api'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDashboardStats()
      .then(data => {
        setStats(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching dashboard stats:', err)
        setError('Failed to load dashboard statistics')
        setLoading(false)
      })
  }, [])

  const cards = [
    {
      title: 'Total Students',
      value: stats?.total_students || 0,
      icon: Users,
      color: 'bg-blue-500',
      link: '/students',
      description: 'Manage students'
    },
    {
      title: 'Active Classes',
      value: stats?.total_classes || 0,
      icon: GraduationCap,
      color: 'bg-green-500',
      link: '/classes',
      description: 'Manage classes'
    },
    {
      title: 'Schools',
      value: stats?.total_schools || 0,
      icon: Building2,
      color: 'bg-purple-500',
      link: '/schools',
      description: 'Manage schools'
    },
    {
      title: 'Average Score',
      value: stats?.system_average ? `${stats.system_average.toFixed(1)}%` : '0%',
      icon: TrendingUp,
      color: 'bg-yellow-500',
      link: '/results',
      description: 'View results'
    }
  ]

  const quickActions = [
    { label: 'Add School', icon: Plus, link: '/schools', color: 'bg-purple-600 hover:bg-purple-700' },
    { label: 'Add Class', icon: Plus, link: '/classes', color: 'bg-green-600 hover:bg-green-700' },
    { label: 'Add Student', icon: Plus, link: '/students', color: 'bg-blue-600 hover:bg-blue-700' },
    { label: 'Enter Scores', icon: Plus, link: '/scores', color: 'bg-orange-600 hover:bg-orange-700' },
  ]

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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to Pro Results - School Grading System</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card, index) => {
          const Icon = card.icon
          return (
            <Link
              key={index}
              to={card.link}
              className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                  <p className="text-gray-400 text-xs mt-2">{card.description}</p>
                </div>
                <div className={`${card.color} p-3 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-indigo-600 text-sm font-medium group-hover:translate-x-1 transition-transform">
                View details <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <Link
                key={index}
                to={action.link}
                className={`${action.color} text-white rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-transform hover:scale-105`}
              >
                <Icon className="w-6 h-6" />
                <span className="font-medium text-sm">{action.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Best Student */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-green-100 p-2 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Best Performing Student</h3>
          </div>
          {stats?.best_performing_student ? (
            <p className="text-2xl font-semibold text-green-600">{stats.best_performing_student}</p>
          ) : (
            <p className="text-gray-500">No data available</p>
          )}
          <Link to="/results" className="text-indigo-600 text-sm font-medium mt-3 inline-flex items-center hover:underline">
            View full rankings <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {/* Needs Support */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-orange-100 p-2 rounded-lg">
              <TrendingDown className="w-5 h-5 text-orange-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Needs Support</h3>
          </div>
          {stats?.worst_performing_student ? (
            <p className="text-2xl font-semibold text-orange-600">{stats.worst_performing_student}</p>
          ) : (
            <p className="text-gray-500">No data available</p>
          )}
          <Link to="/results" className="text-indigo-600 text-sm font-medium mt-3 inline-flex items-center hover:underline">
            View full rankings <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          {error}
        </div>
      )}

      {/* System Info */}
      <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
        <h3 className="font-bold text-indigo-900 mb-2">Getting Started</h3>
        <p className="text-indigo-700 text-sm mb-4">
          Follow these steps to set up your grading system:
        </p>
        <ol className="list-decimal list-inside text-indigo-700 text-sm space-y-2">
          <li>Add a school in the Schools section</li>
          <li>Create classes for your school</li>
          <li>Add students to each class</li>
          <li>Set up subjects for each class</li>
          <li>Enter test and exam scores</li>
          <li>View results and generate reports</li>
        </ol>
      </div>
    </div>
  )
}
