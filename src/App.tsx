import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { AdminLayout } from './components/admin/AdminLayout';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { AdminDashboard } from './pages/admin/Dashboard';
import { Platforms } from './pages/admin/Platforms';
import { Categories } from './pages/admin/Categories';
import { ProfileSettings } from './pages/admin/Profile';
import { ThemeSettings } from './pages/admin/Theme';
import { Analytics } from './pages/admin/Analytics';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                borderRadius: '12px',
                background: 'var(--color-bg)',
                color: 'var(--color-text)',
                border: '1px solid rgba(0,0,0,0.1)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                fontSize: '14px',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin/login" element={<Login />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="platforms" element={<Platforms />} />
              <Route path="categories" element={<Categories />} />
              <Route path="profile" element={<ProfileSettings />} />
              <Route path="theme" element={<ThemeSettings />} />
              <Route path="analytics" element={<Analytics />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
