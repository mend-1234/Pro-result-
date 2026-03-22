import React, { useState } from 'react'
import { Plus, AlertCircle, Loader } from 'lucide-react'

/**
 * AddStudentForm Component
 * Form to add new students to the system
 * 
 * Posts to: POST http://127.0.0.1:3000/students
 * Request body: { name: string, class_id: uuid }
 * Handles validation, loading, and error states
 */
export default function AddStudentForm({ onStudentAdded }) {
  const [formData, setFormData] = useState({
    name: '',
    class_id: ''
  })

  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Sample class IDs for demo purposes
  const sampleClasses = [
    { id: '123e4567-e89b-12d3-a456-426614174000', label: 'Class A' },
    { id: '123e4567-e89b-12d3-a456-426614174001', label: 'Class B' },
    { id: '123e4567-e89b-12d3-a456-426614174002', label: 'Class C' },
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError(null) // Clear error on input change
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Student name is required')
      return false
    }
    if (formData.name.trim().length < 2) {
      setError('Student name must be at least 2 characters')
      return false
    }
    if (!formData.class_id) {
      setError('Class selection is required')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    try {
      setLoading(true)
      setError(null)
      setSuccess(false)
      
      // API call to create new student
      const response = await fetch('http://127.0.0.1:3000/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          class_id: formData.class_id
        })
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Failed to add student: ${response.statusText}`)
      }
      
      const newStudent = await response.json()
      
      // Success state
      setSuccess(true)
      setFormData({ name: '', class_id: '' })
      
      // Notify parent component to refresh student list
      if (onStudentAdded) {
        onStudentAdded(newStudent)
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
      
    } catch (err) {
      console.error('Error adding student:', err)
      setError(err.message || 'Failed to add student. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Plus className="w-5 h-5 text-blue-500" />
        Add New Student
      </h3>

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
          <span className="text-green-600 text-xl mt-0.5">✓</span>
          <div>
            <p className="text-green-700 text-sm font-semibold">Student added successfully!</p>
            <p className="text-green-600 text-xs mt-1">{formData.name} has been added to the system</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 text-sm font-semibold">Error</p>
            <p className="text-red-600 text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Student Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., John Smith"
            disabled={loading}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
            required
          />
        </div>

        {/* Class ID */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Class <span className="text-red-500">*</span>
          </label>
          <select
            name="class_id"
            value={formData.class_id}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none bg-white cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
            required
          >
            <option value="">Choose a class...</option>
            {sampleClasses.map(cls => (
              <option key={cls.id} value={cls.id}>{cls.label}</option>
            ))}
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg disabled:shadow-none flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Adding Student...
            </>
          ) : (
            <>
              <Plus className="w-5 h-5" />
              Add Student
            </>
          )}
        </button>
      </form>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700">
        <p className="font-semibold mb-1">💡 Tip:</p>
        <p>Students start with no scores. Add scores through the StudentList update button.</p>
      </div>
    </div>
  )
}
