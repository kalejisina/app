import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CompanySettings from './pages/CompanySettings';
import Employees from './pages/Employees';
import WorkingHours from './pages/WorkingHours';
import Attendance from './pages/Attendance';
import SalarySettings from './pages/SalarySettings';
import SalaryList from './pages/SalaryList';
import PaySlip from './pages/PaySlip';
import Wallet from './pages/Wallet';
import SuperAdmin from './pages/SuperAdmin';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.baseURL = API;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      checkGoogleAuth();
    }
  }, []);

  const checkGoogleAuth = async () => {
    const hash = window.location.hash;
    if (hash && hash.includes('session_id')) {
      const sessionId = hash.split('session_id=')[1]?.split('&')[0];
      if (sessionId) {
        try {
          const response = await axios.post('/auth/google/session', {}, {
            headers: { 'X-Session-ID': sessionId }
          });
          const { user: userData, token: newToken } = response.data;
          setToken(newToken);
          setUser(userData);
          localStorage.setItem('token', newToken);
          axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
          window.location.hash = '';
          toast.success('ورود موفقیت‌آمیز بود!');
        } catch (error) {
          console.error('Google auth error:', error);
          toast.error('خطا در ورود با گوگل');
        }
      }
    }
    setLoading(false);
  };

  const fetchUser = async () => {
    try {
      const response = await axios.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Fetch user error:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, newToken) => {
    setUser(userData);
    setToken(newToken);
    localStorage.setItem('token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 to-teal-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage onLogin={login} />} />
          
          <Route path="/dashboard" element={user ? <Dashboard user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/company-settings" element={user ? <CompanySettings user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/employees" element={user ? <Employees user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/working-hours" element={user ? <WorkingHours user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/attendance" element={user ? <Attendance user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/salary-settings" element={user ? <SalarySettings user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/salary-list" element={user ? <SalaryList user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/pay-slip/:employeeId" element={user ? <PaySlip user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/wallet" element={user ? <Wallet user={user} onLogout={logout} /> : <Navigate to="/login" />} />
          <Route path="/super-admin" element={user?.role === 'super_admin' ? <SuperAdmin user={user} onLogout={logout} /> : <Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors />
    </>
  );
}

export default App;
