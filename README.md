# Attendance System

A production-ready attendance system built with React, Vite, TypeScript, and Supabase.

## Features

- **Multi-tenant System**: School and Company modes
- **User Management**: Role-based access control (Super Admin, Admin, Teacher, Student, HR, Employee)
- **Biometric Registration**: Face scan and fingerprint support
- **GPS Validation**: Location-based attendance tracking
- **Real-time Dashboard**: Advanced filtering and Excel export
- **Bell System**: Automated school bell scheduling
- **Mobile-first**: PWA optimized for low-end devices
- **Offline Support**: Retry mechanism when online

## Tech Stack

### Frontend
- React 19 + Vite
- TypeScript
- Tailwind CSS
- React Router

### Backend
- Supabase (PostgreSQL)
- Supabase Auth
- Supabase Storage
- Supabase Edge Functions

## Quick Start

1. **Clone and install dependencies**
   ```bash
   cd attendance-system
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

3. **Set up database**
   ```bash
   # Run the SQL schema in your Supabase project
   cat database/schema.sql | supabase db push
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

## Database Schema

The system uses the following main tables:
- `users` - User profiles and roles
- `attendance` - Attendance records with GPS
- `biometrics` - Biometric metadata
- `classes` - School classes
- `subjects` - School subjects
- `divisions` - Company divisions
- `bell_schedule` - Automated bell scheduling

## Security Features

- **Row Level Security (RLS)** on all tables
- **Role-based access control**
- **GPS radius validation**
- **Biometric metadata only** (no raw images)
- **Supabase Auth integration**

## Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy to Vercel/Netlify**
   - Connect your repository
   - Set environment variables
   - Deploy automatically

3. **Set up Supabase Edge Functions**
   ```bash
   supabase functions deploy bell-trigger
   supabase functions deploy bell-schedule
   ```

## Excel Export

The system includes comprehensive Excel export functionality:
- Attendance reports with filters
- Multiple sheet support
- Auto column width
- Bold headers
- Date formatting

## Mobile Optimization

- PWA manifest
- Service worker for offline support
- Responsive design for all screen sizes
- Optimized for low-end Android devices
- Minimal bundle size with lazy loading

## Environment Variables

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_APP_MODE=school
VITE_GPS_RADIUS=100
VITE_BELL_SCHEDULE_ENABLED=true
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
