# Pro Results - School Grading Dashboard

A modern, full-stack grading system for schools with a React frontend and Rust backend. Perfect for teachers and educators to manage student grades efficiently.

> ⚡ **Quick Start**: This is a monorepo with two projects:
> - `grading_frontend/` - React + Vite + Tailwind CSS
> - `grading_backend/` - Rust + Axum + PostgreSQL

## Features

✨ **Modern Design**
- Soft color palette with blues, greens, and yellows
- Rounded cards and friendly typography
- Professional yet approachable look
- Fully responsive layout

📊 **Dashboard Components**
- Header with "Pro Results" branding and school-themed icon
- Statistics cards showing key metrics
- Student grade table with color-coded grades (A, B, C, F)
- Grade submission form with validation
- Trend indicators for student performance

🎨 **Design Highlights**
- No dark mode (light theme only)
- Soft gradients and shadows
- Accessible form inputs
- Mobile-friendly tables
- Hover effects and transitions

## Tech Stack

- **React 18** - UI library
- **Tailwind CSS 3** - Utility-first CSS
- **Vite** - Fast build tool and dev server
- **Lucide React** - Beautiful icons

## Getting Started

### Prerequisites
- Node.js 16+ and npm/yarn

### Installation

1. Navigate to the project directory:
```bash
cd grading_frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will open automatically at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

This creates optimized files in the `dist` folder.

## Project Structure

```
grading_frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx           # App header with branding
│   │   ├── StatsSection.jsx     # Dashboard statistics
│   │   ├── StudentTable.jsx     # Student grades table
│   │   └── GradeForm.jsx        # Grade submission form
│   ├── App.jsx                   # Main app component
│   ├── main.jsx                  # Entry point
│   └── index.css                 # Global styles
├── index.html                    # HTML template
├── tailwind.config.js            # Tailwind configuration
├── vite.config.js                # Vite configuration
└── package.json                  # Dependencies
```

## Color Palette

| Color | Usage |
|-------|-------|
| Blue (#3B82F6) | Primary color, stats |
| Green (#10B981) | Excellent grades (A) |
| Yellow (#F59E0B) | Good grades (B), warnings |
| Red (#EF4444) | Poor grades (F) |

## Grade Color Coding

- **Green (A)**: 90-100%
- **Blue (B)**: 80-89%
- **Yellow (C)**: 70-79%
- **Red (F)**: Below 70%

## Features Included

1. ✅ **Header Component** - Professional header with school-themed icon
2. ✅ **Stats Dashboard** - Key metrics displayed in friendly cards
3. ✅ **Student Table** - Complete student grades with all subjects
4. ✅ **Grade Form** - Add/update student grades with feedback
5. ✅ **Responsive Design** - Works on mobile, tablet, and desktop
6. ✅ **Color-coded Grades** - Visual feedback for grade performance
7. ✅ **Trend Indicators** - Shows if student is improving or declining

## Future Enhancements

- Student detail pages
- Export grades to PDF/CSV
- Attendance tracking
- Parent/student portals
- Grade statistics and analytics
- Class management
- Real API integration

## Development Notes

- The app uses Tailwind's custom color names (pro-blue, pro-green, etc.)
- All components are functional React components
- Lucide React icons provide school-themed imagery
- Forms are fully styled but validation is basic (enhance as needed)

## Integration with Backend

The form and table are prepared for API integration. To connect with a backend:

1. Replace mock data in StudentTable with API calls
2. Update GradeForm to post to your backend API
3. Add error handling and loading states
4. Implement authentication if needed

## License

This project is part of the Pro Results grading system. All rights reserved © 2026.
