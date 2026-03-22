// Configuration file for Pro Results Dashboard
// Customize colors, text, and settings here

export const config = {
  // App branding
  app: {
    name: 'Pro Results',
    tagline: 'School Grading System',
    version: '1.0.0'
  },

  // Color palette (Tailwind classes)
  colors: {
    primary: 'pro-blue',
    success: 'pro-green',
    warning: 'pro-yellow',
    danger: 'pro-red'
  },

  // Grade thresholds and color mapping
  gradeThresholds: [
    { min: 90, max: 100, label: 'A', letter: 'A', color: 'pro-green' },
    { min: 80, max: 89, label: 'B', letter: 'B', color: 'pro-blue' },
    { min: 70, max: 79, label: 'C', letter: 'C', color: 'pro-yellow' },
    { min: 0, max: 69, label: 'F', letter: 'F', color: 'pro-red' }
  ],

  // Subjects available
  subjects: [
    'Math',
    'English',
    'Science',
    'History',
    'Art',
    'PE',
    'Music',
    'Social Studies',
    'Computer Science',
    'Foreign Language'
  ],

  // Dashboard statistics (can be fetched from API)
  stats: {
    totalStudents: 245,
    averageGrade: 84.5,
    improvement: 12,
    totalClasses: 12
  },

  // Form settings
  form: {
    requireFeedback: false,
    maxFeedbackLength: 500,
    showGradeValidation: true
  },

  // Table settings
  table: {
    itemsPerPage: 10,
    sortBy: 'name',
    displayAverages: true
  },

  // UI/UX settings
  ui: {
    enableAnimations: true,
    roundedCorners: 'rounded-2xl',
    shadowIntensity: 'shadow-md',
    hoverEffects: true
  }
}

export default config
