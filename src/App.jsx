import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { FileProvider } from './contexts/FileContext.jsx';
import { ThemeProvider } from './contexts/ThemeContext.jsx';
import Dashboard from './pages/Dashboard.jsx';
import StarredFiles from './pages/StarredFiles.jsx';
import TrashFiles from './pages/TrashFiles.jsx';
import Settings from './components/common/Settings.jsx';
import FileEditor from './pages/FileEditor.jsx';
import FolderView from './pages/FolderView.jsx';
import DynamicFileView from './pages/DynamicFileView.jsx';
import FilePreview from './pages/FilePreview.jsx';
import FolderOpen from './pages/FolderOpen.jsx';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FileProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/folder/:id" element={<FolderView />} />
              <Route path="/starred" element={<StarredFiles />} />
              <Route path="/trash" element={<TrashFiles />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/edit/:fileId" element={<FileEditor />} />
              <Route path="/file/:id" element={<DynamicFileView />} />
              {/* Dynamic routing for file previews */}
              <Route path="/view" element={<FilePreview />} />
              {/* Dynamic routing for folder opening */}
              <Route path="/open" element={<FolderOpen />} />
              {/* Fallback routing */}
              <Route path="/*" element={<DynamicFileView />} />
            </Routes>
          </Router>
        </FileProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;