import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicOffers } from './pages/PublicOffers';
import { PublicOfferDetail } from './pages/PublicOfferDetail';
import { BookingConfirmation } from './pages/BookingConfirmation';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminOffers } from './pages/AdminOffers';
import { AdminOfferForm } from './pages/AdminOfferForm';
import { AdminBookings } from './pages/AdminBookings';

// Protected Route wrapper to guard secure admin endpoints
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Facing Public Routes */}
        <Route path="/" element={<PublicOffers />} />
        <Route path="/offers/:id" element={<PublicOfferDetail />} />
        <Route path="/booking-confirmation/:id" element={<BookingConfirmation />} />

        {/* Admin Authentication */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Secure Admin Workspace Routes */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/offers" 
          element={
            <ProtectedRoute>
              <AdminOffers />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/offers/new" 
          element={
            <ProtectedRoute>
              <AdminOfferForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/offers/:id" 
          element={
            <ProtectedRoute>
              <AdminOfferForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/bookings" 
          element={
            <ProtectedRoute>
              <AdminBookings />
            </ProtectedRoute>
          } 
        />

        {/* Fallback Catch-All Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
