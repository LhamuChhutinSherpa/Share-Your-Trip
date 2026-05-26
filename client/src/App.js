import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import CreateTrip from './components/CreateTrip';
import TripDetails from './components/TripDetails';
import KhaltiReturn from './components/KhaltiReturn';
import EsewaReturn from './components/EsewaReturn';
import AdminDashboard from './components/AdminDashboard';
import AdminUserDetail from './components/AdminUserDetail';
import AdminReports from './components/AdminReports';
import Home from './pages/Home';
import Explore from './pages/Explore';
import './App.css';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function AdminProtectedRoute({ children }) {
  const isAdmin = localStorage.getItem('isAdmin');
  return isAdmin ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/create-trip" element={
          <ProtectedRoute>
            <CreateTrip />
          </ProtectedRoute>
        } />
        <Route path="/trip/:id" element={<TripDetails />} />
        <Route path="/khalti-return" element={<KhaltiReturn />} />
        <Route path="/esewa-return" element={<EsewaReturn />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/edit-trip/:id" element={
          <ProtectedRoute>
            <CreateTrip />
          </ProtectedRoute>
        } />
        
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/user/:userId" element={
          <AdminProtectedRoute>
            <AdminUserDetail />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/reports" element={
          <AdminProtectedRoute>
            <AdminReports />
          </AdminProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
