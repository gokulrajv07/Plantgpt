import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Page Imports
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import Chat from './pages/Chat';
import Search from './pages/Search';

const AppLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-darkBg text-slate-100">
      {/* Persistent Navigation Sidebar */}
      <Sidebar />
      
      {/* Primary Page Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Authentication routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Secure Protected Workspace routes */}
          <Route element={<ProtectedRoute />}>
            <Route 
              path="/" 
              element={
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              } 
            />
            <Route 
              path="/documents" 
              element={
                <AppLayout>
                  <Documents />
                </AppLayout>
              } 
            />
            <Route 
              path="/chat" 
              element={
                <AppLayout>
                  <Chat />
                </AppLayout>
              } 
            />
            <Route 
              path="/search" 
              element={
                <AppLayout>
                  <Search />
                </AppLayout>
              } 
            />
          </Route>

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
