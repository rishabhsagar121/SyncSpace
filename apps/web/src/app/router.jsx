// apps/web/src/app/router.jsx
import { createBrowserRouter } from 'react-router-dom';
import Landing from '@/pages/Landing/Landing';
import Login from '@/pages/Login/Login';
import Register from '@/pages/Register/Register';
import Dashboard from '@/pages/Dashboard/DashBoard';
import Rooms from '@/pages/Rooms/Rooms';
import Room from '@/pages/Room/Room';
import Friends from '@/pages/Friends/Friends';
import Messages from '@/pages/Messages/Messages';
import Movies from '@/pages/Movies/Movies';
import MovieDetails from '@/pages/MovieDetails/MovieDetails';
import Calendar from '@/pages/Calendar/Calendar';
import Settings from '@/pages/Settings/Settings';
import AppLayout from '@/layouts/AppLayout';
import ProtectedRoute from '@/app/providers/ProtectedRoute';

export const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/app',
        element: <AppLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'movies', element: <Movies /> },
          { path: 'movies/:type/:id', element: <MovieDetails /> },
          { path: 'rooms', element: <Rooms /> },
          { path: 'rooms/:roomId', element: <Room /> },
          { path: 'friends', element: <Friends /> },
          { path: 'messages', element: <Messages /> },
          { path: 'calendar', element: <Calendar /> },
          { path: 'settings', element: <Settings /> },
        ],
      },
    ],
  },
]);