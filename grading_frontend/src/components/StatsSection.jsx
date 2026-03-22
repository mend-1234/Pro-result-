import React from 'react'
import { Users, TrendingUp, Award, BookOpen } from 'lucide-react'

const StatCard = ({ icon: Icon, label, value, color }) => {
  const colorClasses = {
    blue: 'bg-pro-blue-light text-pro-blue',
    green: 'bg-pro-green-light text-pro-green',
    yellow: 'bg-pro-yellow-light text-pro-yellow',
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`${colorClasses[color]} p-4 rounded-xl`}>
          <Icon className="w-7 h-7" />
        </div>
      </div>
    </div>
  )
}

export default function StatsSection() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <StatCard 
        icon={Users} 
        label="Total Students" 
        value="245" 
        color="blue" 
      />
      <StatCard 
        icon={Award} 
        label="Average Grade" 
        value="84.5%" 
        color="green" 
      />
      <StatCard 
        icon={TrendingUp} 
        label="Improvement" 
        value="+12%" 
        color="yellow" 
      />
      <StatCard 
        icon={BookOpen} 
        label="Classes" 
        value="12" 
        color="blue" 
      />
    </div>
  )
}
