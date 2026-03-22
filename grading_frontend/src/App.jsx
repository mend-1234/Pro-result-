import React, { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Schools from './pages/Schools'
import Classes from './pages/Classes'
import Students from './pages/Students'
import Subjects from './pages/Subjects'
import Scores from './pages/Scores'
import Results from './pages/Results'
import { AlertCircle, Loader } from 'lucide-react'

/**
 * Main App Component
 * Renders the application structure with Header and routing
 */
function App() {
  const [apiConnected, setApiConnected] = useState(null)
  const [checking, setChecking] = useState(true)

  // Check API connectivity on app load
  useEffect(() => {
    const checkAPI = async () => {
      try {
        const response = await fetch('http://127.0.0.1:3000/health')
        setApiConnected(response.ok)
      } catch (err) {
        console.error('API health check failed:', err)
        setApiConnected(false)
      } finally {
        setChecking(false)
      }
    }

    checkAPI()
  }, [])

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        {/* API Status Banner */}
        {!checking && !apiConnected && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-4">
            <div className="max-w-7xl mx-auto flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-700 font-semibold">Backend API Unavailable</p>
                <p className="text-red-600 text-sm mt-1">
                  Make sure the Rust backend is running at http://127.0.0.1:3000
                </p>
              </div>
            </div>
          </div>
        )}

        {checking && (
          <div className="bg-blue-50 border-b border-blue-200 px-4 py-4">
            <div className="max-w-7xl mx-auto flex items-center gap-2">
              <Loader className="w-4 h-4 text-blue-600 animate-spin" />
              <p className="text-blue-700 font-semibold text-sm">Checking backend connection...</p>
            </div>
          </div>
        )}

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/schools" element={<Schools />} />
            <Route path="/classes" element={<Classes />} />
            <Route path="/classes/:schoolId" element={<Classes />} />
            <Route path="/students" element={<Students />} />
            <Route path="/students/:classId" element={<Students />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/subjects/:classId" element={<Subjects />} />
            <Route path="/scores" element={<Scores />} />
            <Route path="/scores/:classId" element={<Scores />} />
            <Route path="/results" element={<Results />} />
            <Route path="/results/:classId" element={<Results />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div>
                <h4 className="font-bold text-gray-900 mb-2">About</h4>
                <p className="text-gray-600 text-sm">Pro Results - School Grading System designed for teachers.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Quick Links</h4>
                <ul className="text-gray-600 text-sm space-y-1">
                  <li><a href="/" className="hover:text-blue-600">Dashboard</a></li>
                  <li><a href="/schools" className="hover:text-blue-600">Schools</a></li>
                  <li><a href="/students" className="hover:text-blue-600">Students</a></li>
                  <li><a href="/results" className="hover:text-blue-600">Results</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">API Info</h4>
                <p className="text-gray-600 text-sm">Backend: {apiConnected ? '✓ Connected' : '⚠ Disconnected'}</p>
                <p className="text-gray-600 text-sm">Endpoint: http://127.0.0.1:3000</p>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-8 text-center text-gray-600 text-sm">
              <p>© 2026 Pro Results - School Grading System. All rights reserved.</p>
              <p className="mt-2">Designed for teachers and educators to manage grades efficiently</p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App
