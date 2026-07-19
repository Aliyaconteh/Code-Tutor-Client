# Smart Code Tutor - Frontend

React + Vite frontend for the Smart Code Tutor application.

## Features

- Modern React 18 with Vite
- Tailwind CSS for styling
- Monaco Editor for code editing
- React Router v6 for navigation
- React Hook Form + Zod for validation
- React Hot Toast for notifications
- Dark mode support
- Responsive design

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your credentials
```

3. Start development server:
```bash
npm run dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| VITE_API_URL | Backend API URL (default: http://localhost:5000/api) |
| VITE_SUPABASE_URL | Supabase project URL |
| VITE_SUPABASE_ANON_KEY | Supabase anonymous key |

## Project Structure

```
src/
├── components/     # Reusable UI components
│   ├── Common/     # Generic components (Button, Input, Card, etc.)
│   ├── Navbar/     # Navigation bar
│   ├── Sidebar/    # Sidebar navigation
│   └── ...
├── context/        # React context providers
│   ├── AuthContext.jsx
│   └── ThemeContext.jsx
├── hooks/          # Custom React hooks
├── layouts/        # Page layouts
├── pages/          # Page components
├── services/       # API service layers
├── utils/          # Utility functions
├── App.jsx         # Main app with routing
└── main.jsx        # Entry point
```

## Key Components

### Monaco Editor
Code editing with syntax highlighting, IntelliSense, and theme support.

### Authentication
Supabase Auth integration with JWT tokens stored in HTTP-only cookies.

### AI Chat
Real-time chat interface for follow-up questions about analyzed code.

### Dashboard
Analytics overview with charts and statistics.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Deployment

1. Build: `npm run build`
2. Deploy `dist/` folder to Vercel, Netlify, or any static hosting
3. Configure environment variables in hosting platform
4. Set up redirects for SPA routing

## Tech Stack

- React 18
- Vite 5
- Tailwind CSS 3
- Monaco Editor
- React Router 6
- Axios
- React Hook Form + Zod
- Lucide React (icons)
- React Hot Toast
- React Markdown
- React Syntax Highlighter