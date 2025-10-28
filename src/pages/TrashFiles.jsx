import React from 'react';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import Sidebar from '../components/common/Sidebar.jsx';
import Header from '../components/common/Header.jsx';
import FileGrid from '../components/files/FileGrid.jsx';
import FileList from '../components/files/FileList.jsx';
import Breadcrumb from '../components/common/Breadcrumb.jsx';

const TrashFiles = () => {
  const { viewMode } = useFiles();
  const { theme } = useTheme();

  // Filter files to show only those in trash
  // In a real app, files would have a 'trashed' property
  // For now, we'll simulate with an empty array
  const trashFiles = [];

  // Empty handler functions since we removed the modals
  const handleSidebarToggle = () => { };

  return (
    <div className={`flex h-screen overflow-hidden ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Sidebar */}
      <Sidebar activeItem="trash" />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          onToggleSidebar={handleSidebarToggle}
          onUpload={() => { }}
          onCreateFolder={() => { }}
        />

        {/* Content area */}
        <div className="flex-1 overflow-auto p-4">
          {/* Breadcrumb */}
          <Breadcrumb
            currentPath={['Trash']}
          />

          {/* File display area */}
          <div className={`mt-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm p-4`}>
            {trashFiles.length > 0 ? (
              viewMode === 'grid' ? (
                <FileGrid files={trashFiles} />
              ) : (
                <FileList files={trashFiles} />
              )
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className={`text-6xl mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`}>
                  🗑️
                </div>
                <h3 className={`text-xl font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                  Your trash is empty
                </h3>
                <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Files you delete will appear here temporarily before being permanently removed.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrashFiles;