import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import ClientMenu from './pages/ClientMenu';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="bg-[#0f1115] h-screen"></div>;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<ClientMenu />} />
        <Route path="/login" element={<Login />} />
        <Route 
          path="/admin" 
          element={user ? <AdminDashboard /> : <Navigate transition to="/login" />} 
        />
      </Routes>
    </Router>
  );
}

export default App;