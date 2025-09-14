import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Market from './pages/Market';
import Settings from './pages/Settings';
import Swap from './pages/Swap';
import Send from './pages/Send';
import Sell from './pages/Sell';
import ProtectedRoute from './components/ProtectedRoute';
import Fund from './pages/Fund';
import Transactions from './pages/Transactions';
import AdminPanel from './pages/AdminPanel';
import AdminRoute from './contexts/AdminRoute';
import { api } from './api';

function App() {

const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchUserData();
    } else {
      setIsLoading(false);
    }
  }, []);

const fetchUserData = async () => {
  setIsLoading(true);
  try {
    const userData = await api.get("/auth/me"); // ✅ use api.get
    setUser(userData);
  } catch (error) {
    console.error("Error fetching user data:", error);
    localStorage.removeItem("token");
  } finally {
    setIsLoading(false);
  }
};
    
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                theme: {
                  primary: '#4aed88',
                },
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/market" element={
              <ProtectedRoute>
                <Layout>
                  <Market />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/swap" element={
              <ProtectedRoute>
                <Layout>
                  <Swap />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/send" element={
              <ProtectedRoute>
                <Layout>
                  <Send />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/sell" element={
              <ProtectedRoute>
                <Layout>
                  <Sell />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/fund" element={
              <ProtectedRoute>
                <Layout>
                  <Fund />
                </Layout>
              </ProtectedRoute>
            } />
         <Route path="/transactions" element={
              <ProtectedRoute>
                <Layout>
                  <Transactions/>
                </Layout>
              </ProtectedRoute>
            } />
             <Route
                path="/admin"
                element={
                  <AdminRoute user={user}>
                    <Layout>
                    <AdminPanel />
                    </Layout>
                  </AdminRoute>
                }
              />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;