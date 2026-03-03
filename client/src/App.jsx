import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/auth/Login';
import Workspace from './Workspace';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/select" element={<Workspace startState="selector" />} />
      <Route path="/dashboard" element={<Workspace startState="dashboard" />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;