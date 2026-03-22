import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookOpen, Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react'
import { fetchClasses, fetchSubjects, fetchSubjectsByClass, createSubject, deleteSubject } from '../api'

export default function Subjects() {
  const { classId } = useParams()
  const [subjects, setSubjects] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [success, setSuccess] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    class_id: ''
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [classId])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load classes
      const classesData = await fetchClasses()
      setClasses(Array.isArray(classesData) ? classesData : [])
      
      // Load subjects
      let subjectsData
      if (classId) {
        subjectsData = await fetchSubjectsByClass(classId)
      } else {
        subjectsData = await fetchSubjects()
      }
      setSubjects(Array.isArray(subjectsData) ? subjectsData : [])
      setError(null)
    } catch (err) {
      console.error('Error loading data:', err)
      setError('Failed to load data')
      setSubjects([])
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
      await createSubject(formData)
      setSuccess('Subject created successfully!')
      setFormData({ name: '', class_id: '' })
      setShowForm(false)
      loadData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Error creating subject:', err)
      setError('Failed to create subject')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return

    try {
      await deleteSubject(id)
      setSuccess('Subject deleted successfully!')
      loadData()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Error deleting subject:', err)
      setError('Failed to delete subject')
    }
  }

  // Get class name by ID
  const getClassName = (id) => {
    const cls = classes.find(c => c.id === id)
    return cls ? cls.name : 'Unknown Class'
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
            <BookOpen className="w-8 h-8 text-blue-600" />
            Subjects
          </h1>
          <p className="text-gray-600 mt-1">Manage subjects for your classes</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Subject
        </button>
      </div>

      {/* Class Filter */}
      {classes.length > 0 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          <Link
            to="/subjects"
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
              !classId ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            All Classes
          </Link>
          {classes.map((cls) => (
            <Link
              key={cls.id}
              to={`/subjects/${cls.id}`}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                classId === cls.id ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {cls.name}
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

      {/* Add Subject Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Subject</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Mathematics, English, Science"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class *</label>
                <select
                  required
                  value={formData.class_id}
                  onChange={(e) => setFormData({ ...formData, class_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a class</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-xl font-medium"
              >
                {submitting ? 'Creating...' : 'Create Subject'}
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

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-100">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Subjects Yet</h3>
          <p className="text-gray-500 mb-4">Add your first subject to get started</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-medium inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Subject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject.id} className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">{subject.name}</h3>
                  <p className="text-gray-500 text-sm mt-1">{getClassName(subject.class_id)}</p>
                </div>
                <button
                  onClick={() => handleDelete(subject.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <Link
                  to={`/scores/${subject.class_id}`}
                  className="text-blue-600 font-medium hover:underline text-sm"
                >
                  Enter Scores →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
