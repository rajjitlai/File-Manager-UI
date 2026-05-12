import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';

// Components
import Sidebar from '../components/common/Sidebar.jsx';
import Header from '../components/common/Header.jsx';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import FileGrid from '../components/files/FileGrid.jsx';
import FileList from '../components/files/FileList.jsx';
import UploadModal from '../components/modals/UploadModal.jsx';
import CreateModal from '../components/modals/CreateModal.jsx';
import CreateFileModal from '../components/modals/CreateFileModal.jsx';
import { FiRefreshCw as Refresh } from 'react-icons/fi';

const FolderView = () => {
  const { id } = useParams(); // Can be folder path or ID
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { 
    viewMode, 
    getCurrentFiles, 
    currentFolderId, 
    navigateToFolder, 
    refresh, 
    files, 
    isLoading,
    createFolder,
    addFiles
  } = useFiles();
  const { theme } = useTheme();

  const [folderName, setFolderName] = useState('Folder');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateFileModalOpen, setIsCreateFileModalOpen] = useState(false);

  const folderNameFromQuery = searchParams.get('folder_name');

  const openSidebar = () => setIsSidebarOpen(true);
  const closeSidebar = () => setIsSidebarOpen(false);

  // Navigate to the folder when component mounts or folder ID/Name changes
  useEffect(() => {
    const folderIdentifier = id || folderNameFromQuery;

    if (folderIdentifier && folderIdentifier !== currentFolderId) {
      navigateToFolder(folderIdentifier);
    }
  }, [id, folderNameFromQuery, navigateToFolder, currentFolderId]);


  // Update folder name when files or currentFolderId change
  useEffect(() => {
    if (currentFolderId) {
        // Try to find the current folder's name in the files list (if its parent was loaded)
        // or just use the ID if it's actually a path
        const folder = files.find(f => (f.id.toString() === currentFolderId || f.title === currentFolderId) && f.is_folder);
        if (folder) {
          setFolderName(folder.title);
        } else {
          setFolderName(currentFolderId);
        }
    } else {
      setFolderName('Home');
    }
  }, [files, currentFolderId]);

  const handleFileClick = (file) => {
    if (file.is_folder) {
      navigate(`/folder/${encodeURIComponent(file.path || file.title)}`);
    } else {
      navigate(`/file/${encodeURIComponent(file.path || file.title)}`);
    }
  };

  const handleCreateFolder = async (name) => {
    try {
      await createFolder(name);
      setIsCreateModalOpen(false);
    } catch (error) {
      alert('Failed to create folder');
    }
  };

  const handleUploadFiles = async (uploadedFiles) => {
    try {
        for (const file of uploadedFiles) {
            await addFiles({ file, title: file.name, type: 'file' });
        }
        setIsUploadModalOpen(false);
    } catch (error) {
        console.error('Error uploading files:', error);
        alert('Failed to upload some files');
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
          onUpload={() => setIsUploadModalOpen(true)}
          onCreateFolder={() => setIsCreateModalOpen(true)}
          onCreateFile={() => setIsCreateFileModalOpen(true)}
          onToggleSidebar={openSidebar}
        />

        {/* Breadcrumb */}
        <div className={`px-4 sm:px-6 py-3 border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <Breadcrumb />
        </div>

        {/* File Content Area */}
        <div className="flex-1 p-4 sm:p-6 overflow-auto">
          <div className="mb-6 flex justify-between items-center">
            <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                {folderName}
            </h1>
            <button 
                onClick={() => refresh()} 
                className={`p-2 rounded-full transition-colors ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-200 text-gray-500'}`}
                title="Refresh"
            >
                <Refresh className={isLoading ? 'animate-spin' : ''} />
            </button>
          </div>

          {isLoading && files.length === 0 ? (
            <div className="flex justify-center items-center h-40">
              <div className={`animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 ${theme === 'dark' ? 'border-blue-400' : 'border-blue-500'}`}></div>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <div className={`w-24 h-24 mx-auto mb-4 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'} rounded-full flex items-center justify-center`}>
                <span className="text-4xl text-gray-400">📁</span>
              </div>
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>This folder is empty</p>
              <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                Upload files or create folders to get started
              </p>
            </div>
          ) : (
            <>
              {viewMode === 'grid' ? (
                <FileGrid files={filteredFiles} onFileClick={handleFileClick} />
              ) : (
                <FileList files={filteredFiles} onFileClick={handleFileClick} />
              )}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleUploadFiles}
      />
      <CreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateFolder={handleCreateFolder}
      />
      <CreateFileModal
        isOpen={isCreateFileModalOpen}
        onClose={() => setIsCreateFileModalOpen(false)}
      />
    </div>
  );
};

export default FolderView;