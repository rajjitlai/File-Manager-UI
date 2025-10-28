import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import Sidebar from '../components/common/Sidebar.jsx';
import Header from '../components/common/Header.jsx';
import FileGrid from '../components/files/FileGrid.jsx';
import FileList from '../components/files/FileList.jsx';
import { VIEW_MODES } from '../utils/constants';

const StarredFiles = () => {
  const { 
    files, 
    viewMode,
    refresh
  } = useFiles();
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Filter starred files
  const starredFiles = files.filter(file => file.starred);

  React.useEffect(() => {
    // Refresh files when component mounts
    refresh();
  }, [refresh]);

  return (
    <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header 
          onUpload={() => {}}
          onCreateFolder={() => {}}
          onToggleSidebar={() => {}}
        />

        {/* File Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Breadcrumb */}
          <div className="flex items-center mb-6">
            <button 
              className={`${theme === 'dark' ? 'text-gray-300 hover:text-primary-400' : 'text-gray-600 hover:text-primary-600'} mr-2`}
              onClick={() => navigate('/')}
            >
              Home
            </button>
            <span className={`mx-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>/</span>
            <span className="font-medium">Starred</span>
          </div>

          {/* Starred Files View */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-6">Starred Files</h2>
            {starredFiles.length === 0 ? (
              <div className={`text-center py-12 rounded-xl border ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className={`w-20 h-20 mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </div>
                <h3 className={`text-lg font-medium mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>No starred files yet</h3>
                <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Click the star icon on any file to save it to your starred collection.</p>
                <button 
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
                  onClick={() => navigate('/')}
                >
                  Browse Files
                </button>
              </div>
            ) : (
              viewMode === VIEW_MODES.GRID ? (
                <FileGrid files={starredFiles} />
              ) : (
                <FileList files={starredFiles} />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StarredFiles;