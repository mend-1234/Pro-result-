import React, { useState } from 'react'
import { Send } from 'lucide-react'

export default function GradeForm() {
  const [formData, setFormData] = useState({
    studentName: '',
    subject: '',
    grade: '',
    feedback: ''
  })

  const subjects = ['Math', 'English', 'Science', 'History', 'Art', 'PE']

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Form submitted:', formData)
    setFormData({
      studentName: '',
      subject: '',
      grade: '',
      feedback: ''
    })
    alert('Grade submitted successfully!')
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Record Student Grade</h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Student Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Student Name
            </label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleChange}
              placeholder="Enter student name"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pro-blue focus:border-transparent transition-all"
              required
            />
          </div>

          {/* Subject Select */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Subject
            </label>
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pro-blue focus:border-transparent transition-all appearance-none bg-white cursor-pointer"
              required
            >
              <option value="">Select a subject</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>

          {/* Grade Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Grade (0-100)
            </label>
            <input
              type="number"
              name="grade"
              value={formData.grade}
              onChange={handleChange}
              placeholder="Enter grade"
              min="0"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pro-blue focus:border-transparent transition-all"
              required
            />
          </div>
        </div>

        {/* Feedback Textarea */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Feedback (Optional)
          </label>
          <textarea
            name="feedback"
            value={formData.feedback}
            onChange={handleChange}
            placeholder="Add constructive feedback for the student..."
            rows="4"
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pro-blue focus:border-transparent transition-all resize-none"
          ></textarea>
        </div>

        {/* Submit Button */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 bg-gradient-to-r from-pro-blue to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2"
          >
            <Send className="w-5 h-5" />
            <span>Submit Grade</span>
          </button>
          
          <button
            type="reset"
            onClick={() => setFormData({ studentName: '', subject: '', grade: '', feedback: '' })}
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all"
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  )
}
