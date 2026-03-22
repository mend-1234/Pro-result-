import React, { useState, useEffect } from 'react'
import { Edit2, AlertCircle, Loader, Plus, X } from 'lucide-react'

/**
 * UpdateScoresForm Component
 * Form to update student scores with multiple score entries
 * 
 * Puts to: PUT http://127.0.0.1:3000/students/:id/scores
 * Request body: { term_scores: [num, num, ...] }
 * Handles validation, error states, and multiple score inputs
 */
export default function UpdateScoresForm({ student, onClose, onUpdateComplete }) {
  const [scores, setScores] = useState([])
  const [newScore, setNewScore] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Initialize scores from student data
  useEffect(() => {
    if (student && student.term_scores) {
      setScores(student.term_scores)
    }
  }, [student])

  const handleAddScore = () => {
    if (!newScore.trim()) {
      setError('Please enter a score')
      return
    }

    const scoreValue = parseInt(newScore)
    if (isNaN(scoreValue) || scoreValue < 0 || scoreValue > 100) {
      setError('Score must be a number between 0 and 100')
      return
    }

    setScores([...scores, scoreValue])
    setNewScore('')
    setError(null)
  }

  const handleRemoveScore = (index) => {
    setScores(scores.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (scores.length === 0) {
      setError('Please add at least one score')
      return
    }

    try {
      setLoading(true)
      setError(null)
      setSuccess(false)

      // API call to update scores
      const response = await fetch(`http://127.0.0.1:3000/students/${student.id}/scores`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          term_scores: scores
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Failed to update scores: ${response.statusText}`)
      }

      const updatedStudent = await response.json()

      setSuccess(true)

      // Notify parent and close after 2 seconds
      setTimeout(() => {
        if (onUpdateComplete) {
          onUpdateComplete(updatedStudent)
        }
        if (onClose) {
          onClose()
        }
      }, 2000)

    } catch (err) {
      console.error('Error updating scores:', err)
      setError(err.message || 'Failed to update scores. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!student) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <p className="text-gray-600">Select a student to update scores</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Edit2 className="w-5 h-5 text-green-500" />
          Update Scores: {student.name}
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        )}
      </div>

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
          <span className="text-green-600 text-xl mt-0.5">✓</span>
          <div>
            <p className="text-green-700 text-sm font-semibold">Scores updated successfully!</p>
            <p className="text-green-600 text-xs mt-1">Closing form...</p>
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
        {/* Student Info */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">Class ID:</span> {student.class_id.slice(0, 8)}...
          </p>
          <p className="text-sm text-gray-600 mt-1">
            <span className="font-semibold">Current Scores:</span> {scores.length} entries
          </p>
        </div>

        {/* Add Score Input */}
        <div className="flex gap-2">
          <input
            type="number"
            value={newScore}
            onChange={(e) => {
              setNewScore(e.target.value)
              setError(null)
            }}
            placeholder="Enter score (0-100)"
            min="0"
            max="100"
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all disabled:bg-gray-100"
          />
          <button
            type="button"
            onClick={handleAddScore}
            disabled={loading}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-xl font-semibold transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        {/* Scores List */}
        <div className="space-y-2">
          {scores.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-600 mb-2 uppercase">Added Scores ({scores.length})</p>
              <div className="flex flex-wrap gap-2">
                {scores.map((score, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-green-200 rounded-lg px-3 py-2 flex items-center gap-2 text-sm"
                  >
                    <span className="font-semibold text-green-600">{score}%</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveScore(idx)}
                      disabled={loading}
                      className="text-gray-400 hover:text-red-600 disabled:cursor-not-allowed"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Statistics */}
        {scores.length > 0 && (
          <div className="grid grid-cols-2 gap-2 bg-blue-50 p-3 rounded-lg">
            <div>
              <p className="text-xs text-blue-600 font-semibold">Total</p>
              <p className="text-lg font-bold text-blue-600">{scores.reduce((a, b) => a + b, 0)}</p>
            </div>
            <div>
              <p className="text-xs text-blue-600 font-semibold">Average</p>
              <p className="text-lg font-bold text-blue-600">{(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)}%</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || scores.length === 0}
          className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg disabled:shadow-none flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Updating...
            </>
          ) : (
            <>
              <Edit2 className="w-5 h-5" />
              Update Scores
            </>
          )}
        </button>
      </form>

      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
        <p className="text-yellow-700 text-xs font-semibold">⚠️ Note:</p>
        <p className="text-yellow-600 text-xs mt-1">All scores will replace existing ones. Enter all scores you want to keep.</p>
      </div>
    </div>
  )
}
