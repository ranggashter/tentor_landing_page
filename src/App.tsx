import Hero from './components/Hero';
import Benefits from './components/Benefits';
import TeachingFields from './components/TeachingFields';
import StudentLevels from './components/StudentLevels';
import HowToJoin from './components/HowToJoin';
import Testimonials from './components/Testimonials';
import RegistrationForm from './components/RegistrationForm';
import Footer from './components/Footer';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminContent from './pages/AdminContent';
import { useAuth } from './auth/AuthContext';

function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Hero />
      <Benefits />
      <TeachingFields />
      <StudentLevels />
      <HowToJoin />
      <Testimonials />
      <RegistrationForm />
      <Footer />
    </div>
  );
}

function RootRedirect() {
  const { isAuthed } = useAuth();
  return <Navigate to={isAuthed ? '/admin/dashboard' : '/login'} replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/content" element={<AdminContent />} />
      </Route>
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

export default App;
