import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { api } from '../utils/api.js';

// Components
import LoginForm from '../components/auth/LoginForm.jsx';
import Sidebar from '../components/common/Sidebar.jsx';
import Header from '../components/common/Header.jsx';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import FileGrid from '../components/files/FileGrid.jsx';
import FileList from '../components/files/FileList.jsx';

const FolderView = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { viewMode, getCurrentFiles, currentFolderId, navigateToFolder, navigateToPath, createFolder, files, isLoading } = useFiles();
  const { theme } = useTheme();
  const [folderName, setFolderName] = useState('Folder');

  // Responsive sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const openSidebar = () => setIsSidebarOpen(true);
  const closeSidebar = () => setIsSidebarOpen(false);

  // Navigate to the folder when component mounts or folder ID changes
  useEffect(() => {
    // Only execute if authenticated
    if (isAuthenticated) {
      // Handle navigation by ID
      if (id && !isNaN(parseInt(id))) {
        const folderId = parseInt(id);
        // Only navigate if we're not already in this folder
        if (folderId !== currentFolderId) {
          const fetchFolderData = async () => {
            try {
              // Navigate directly to the folder
              await navigateToFolder(folderId);

              // Get folder name after navigation
              const folder = files.find(f => f.id === folderId && f.is_folder);
              if (folder) {
                setFolderName(folder.title);
              } else {
                // If folder not found in current files, fetch it directly
                try {
                  const allItems = await api.getItems({});
                  const directFolder = allItems.find(f => f.id === folderId && f.is_folder);
                  if (directFolder) {
                    setFolderName(directFolder.title);
                  }
                } catch (error) {
                  console.error('Error fetching folder directly:', error);
                }
              }
            } catch (error) {
              console.error('Error navigating to folder by ID:', error);
              // Only navigate back to root if we're not already there
              if (currentFolderId !== null) {
                navigateToPath(0);
              }
            }
          };
          fetchFolderData();
        }
      }
    }
  }, [id, navigateToFolder, navigateToPath, currentFolderId, isAuthenticated, files]);

  // Update folder name when files or currentFolderId change
  useEffect(() => {
    if (currentFolderId) {
      const folder = files.find(f => f.id === currentFolderId && f.is_folder);
      if (folder) {
        setFolderName(folder.title);
      }
    } else {
      setFolderName('Home');
    }
  }, [files, currentFolderId]);

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return <LoginForm />;
  }

  const handleCreateFolder = async () => {
    const folderName = prompt('Enter folder name:');
    if (folderName) {
      try {
        await createFolder(folderName);
      } catch (error) {
        alert('Failed to create folder');
      }
    }
  };

  const filteredFiles = getCurrentFiles();

  return (
    <div className={`min-h-screen flex ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      {/* Sidebar - Desktop */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Sidebar - Mobile Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={closeSidebar}>
          <div className="absolute inset-0 bg-black bg-opacity-50" />
          <div className={`absolute inset-y-0 left-0 w-64 shadow-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`} onClick={(e) => e.stopPropagation()}>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <Header
          onUpload={() => { }}
          onCreateFolder={handleCreateFolder}
          onToggleSidebar={openSidebar}
        />

        {/* Breadcrumb */}
        <div className={`px-4 sm:px-6 py-3 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
          <Breadcrumb />
        </div>

        {/* File Content Area */}
        <div className="flex-1 p-4 sm:p-6 overflow-auto">
          <div className="mb-4 flex justify-between items-center">
            <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{folderName}</h1>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-40">
              <div className={`animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 ${theme === 'dark' ? 'border-blue-400' : 'border-blue-500'}`}></div>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <div className={`w-24 h-24 mx-auto mb-4 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'} rounded-full flex items-center justify-center`}>
                <span className="text-4xl text-gray-400">📁</span>
              </div>
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No files or folders found</p>
              <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                Upload files or create folders to get started
              </p>
            </div>
          ) : (
            <>
              {viewMode === 'grid' ? (
                <FileGrid files={filteredFiles} />
              ) : (
                <FileList files={filteredFiles} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FolderView;