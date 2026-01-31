import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import JoinQueuePage from '@/pages/JoinQueuePage';
import UserStatusPage from '@/pages/UserStatusPage';
import AdminLoginPage from '@/pages/AdminLoginPage';
import AdminDashboardPage from '@/pages/AdminDashboardPage';
import ServicesPage from '@/pages/ServicesPage';
import ContactPage from '@/pages/ContactPage';
import FAQsPage from '@/pages/FAQsPage';
import FeedbackPage from '@/pages/FeedbackPage';

const AppRouter = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Router>
      <Routes>
        <Route path="/" element={<JoinQueuePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faqs" element={<FAQsPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="/join" element={<Navigate to="/" replace />} />
        <Route path="/status/:ticketId" element={<UserStatusPage />} />
        <Route path="/ticket/:ticketId" element={<Navigate to="/status/:ticketId" replace />} />

        <Route 
          path="/admin/login" 
          element={
            isAuthenticated ? 
            <Navigate to="/admin/dashboard" replace /> : 
            <AdminLoginPage />
          } 
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default AppRouter;