import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { FileProvider } from './contexts/FileContext.jsx';
import { ThemeProvider } from './contexts/ThemeContext.jsx';
import Dashboard from './pages/Dashboard.jsx';
import StarredFiles from './pages/StarredFiles.jsx';
import TrashFiles from './pages/TrashFiles.jsx';
import Settings from './components/common/Settings.jsx';
import FolderView from './pages/FolderView.jsx';
import FileView from './pages/FileView.jsx';
import './App.css';

function App() {
  return (
    <ThemeProvider>
        <FileProvider>
          <Router>
            <Routes>
              {/* Main Routes */}
              <Route path="/" element={<Dashboard />} />
              <Route path="/folder/:id" element={<FolderView />} />
              <Route path="/file/:id" element={<FileView />} />
              
              {/* Legacy/Query-based Routes (Redirecting to new structure) */}
              <Route path="/open" element={<FolderView />} />
              <Route path="/view" element={<FileView />} />
              <Route path="/edit/:fileId" element={<FileView />} />
              
              {/* Feature Routes */}
              <Route path="/starred" element={<StarredFiles />} />
              <Route path="/trash" element={<TrashFiles />} />
              <Route path="/settings" element={<Settings />} />
              
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </FileProvider>
    </ThemeProvider>
  );
}

export default App;