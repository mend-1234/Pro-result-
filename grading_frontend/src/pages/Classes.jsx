import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { GraduationCap, Plus, Trash2, AlertCircle, CheckCircle, Users } from 'lucide-react'
import { fetchSchools, fetchClasses, fetchClassesBySchool, createClass, deleteClass } from '../api'

export default function Classes() {
  const { schoolId } = useParams()
  const [classes, setClasses] = useState([])
  const [schools, setSchools] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [success, setSuccess] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    school_id: ''
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [schoolId])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load schools for the dropdown
      const schoolsData = await fetchSchools()
      setSchools(Array.isArray(schoolsData) ? schoolsData : [])
      
      // Load classes
      let classesData
      if (schoolId) {
        classesData = await fetchClassesBySchool(schoolId)
      } else {
        classesData = await fetchClasses()
      }
      setClasses(Array.isArray(classesData) ? classesData : [])
      setError(null)
    } catch (err) {
      console.error('Error loading data:', err)
      setError('Failed to load data')
      setClasses([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      await createClass(formData)
      setSuccess('Class created successfully!')
      setFormData({ name: '', school_id: '' })
      setShowForm(false)
      loadData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Error creating class:', err)
      setError('Failed to create class')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return

    try {
      await deleteClass(id)
      setSuccess('Class deleted successfully!')
      loadData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Error deleting class:', err)
      setError('Failed to delete class')
    }
  }

  // Get school name by ID
  const getSchoolName = (id) => {
    const school = schools.find(s => s.id === id)
    return school ? school.name : 'Unknown School'
  }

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
            <GraduationCap className="w-8 h-8 text-green-600" />
            Classes
          </h1>
          <p className="text-gray-600 mt-1">Manage classes for your schools</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Class
        </button>
      </div>

      {/* School Filter */}
      {!schoolId && schools.length > 0 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          <Link
            to="/classes"
            className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium whitespace-nowrap"
          >
            All Schools
          </Link>
          {schools.map((school) => (
            <Link
              key={school.id}
              to={`/classes/${school.id}`}
              className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 font-medium whitespace-nowrap hover:bg-gray-50"
            >
              {school.name}
            </Link>
          ))}
        </div>
      )}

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

      {/* Add Class Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Class</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Grade 10-A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">School *</label>
                <select
                  required
                  value={formData.school_id}
                  onChange={(e) => setFormData({ ...formData, school_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select a school</option>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>{school.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-xl font-medium"
              >
                {submitting ? 'Creating...' : 'Create Class'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-xl font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Classes List */}
      {classes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
          <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Classes Yet</h3>
          <p className="text-gray-500 mb-4">Add your first class to get started</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl font-medium inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Class
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <div key={cls.id} className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">{cls.name}</h3>
                  <p className="text-gray-500 text-sm mt-1">{getSchoolName(cls.school_id)}</p>
                </div>
                <button
                  onClick={() => handleDelete(cls.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
                <Link
                  to={`/students/${cls.id}`}
                  className="flex-1 text-center text-green-600 font-medium hover:underline text-sm py-2 border border-green-200 rounded-lg hover:bg-green-50"
                >
                  <Users className="w-4 h-4 inline mr-1" />
                  Students
                </Link>
                <Link
                  to={`/subjects/${cls.id}`}
                  className="flex-1 text-center text-blue-600 font-medium hover:underline text-sm py-2 border border-blue-200 rounded-lg hover:bg-blue-50"
                >
                  Subjects
                </Link>
                <Link
                  to={`/scores/${cls.id}`}
                  className="flex-1 text-center text-orange-600 font-medium hover:underline text-sm py-2 border border-orange-200 rounded-lg hover:bg-orange-50"
                >
                  Scores
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
