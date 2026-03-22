import { useState, useEffect } from 'react';
import { dashboardAPI } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getStats();
      setStats(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard statistics');
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Dashboard</h1>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {/* Total Students */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-gray-500 text-sm font-semibold uppercase">Total Students</div>
          <div className="text-3xl font-bold text-blue-600 mt-2">{stats?.total_students || 0}</div>
        </div>

        {/* Total Classes */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-gray-500 text-sm font-semibold uppercase">Total Classes</div>
          <div className="text-3xl font-bold text-green-600 mt-2">{stats?.total_classes || 0}</div>
        </div>

        {/* Total Schools */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-gray-500 text-sm font-semibold uppercase">Total Schools</div>
          <div className="text-3xl font-bold text-purple-600 mt-2">{stats?.total_schools || 0}</div>
        </div>

        {/* System Average */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-gray-500 text-sm font-semibold uppercase">System Average</div>
          <div className="text-3xl font-bold text-yellow-600 mt-2">
            {stats?.system_average ? stats.system_average.toFixed(2) : '0.00'}
          </div>
        </div>

        {/* Refresh Button */}
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-center">
          <button
            onClick={fetchDashboardStats}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded"
          >
            Refresh Stats
          </button>
        </div>
      </div>

      {/* Top and Bottom Performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Best Performing Student */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">🏆 Best Student</h2>
          {stats?.best_performing_student ? (
            <div className="text-lg text-green-600 font-semibold">
              {stats.best_performing_student}
            </div>
          ) : (
            <div className="text-gray-500">No data available</div>
          )}
        </div>

        {/* Worst Performing Student */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">📊 Needs Support</h2>
          {stats?.worst_performing_student ? (
            <div className="text-lg text-orange-600 font-semibold">
              {stats.worst_performing_student}
            </div>
          ) : (
            <div className="text-gray-500">No data available</div>
          )}
        </div>
      </div>
    </div>
  );
}
