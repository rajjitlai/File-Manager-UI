import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { api } from '../utils/api.js';
import { FiArrowLeft as ArrowLeft, FiRefreshCw as Refresh, FiFolder as Folder, FiPlus as Plus } from 'react-icons/fi';
import FileGrid from '../components/files/FileGrid.jsx';
import FileList from '../components/files/FileList.jsx';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import CreateModal from '../components/modals/CreateModal.jsx';
import UploadModal from '../components/modals/UploadModal.jsx';

const FolderOpen = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { files, viewMode, createFolder, addFiles } = useFiles();
    const { theme } = useTheme();
    
    const [folder, setFolder] = useState(null);
    const [folderFiles, setFolderFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [folderPath, setFolderPath] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);

    const folderName = searchParams.get('folder_name');

    const searchForFolder = useCallback(async (searchFolderName) => {
        try {
            setLoading(true);
            const searchResults = await api.getItems({ q: searchFolderName });
            const foundFolder = searchResults.find(f => f.title === searchFolderName && f.is_folder);
            
            if (foundFolder) {
                setFolder(foundFolder);
                loadFolderContents(foundFolder.id);
                loadFolderPath(foundFolder.id);
            } else {
                setError(`Folder "${searchFolderName}" not found`);
                setLoading(false);
            }
        } catch (err) {
            console.error('Error searching for folder:', err);
            setError('Failed to search for folder');
            setLoading(false);
        }
    }, []);

    const loadFolderContents = async (folderId) => {
        try {
            setLoading(true);
            const folderContents = await api.getItems({ folder: folderId, trashed: false });
            setFolderFiles(folderContents);
        } catch (err) {
            console.error('Error loading folder contents:', err);
            setError('Failed to load folder contents');
        } finally {
            setLoading(false);
        }
    };

    const loadFolderPath = async (folderId) => {
        try {
            const pathData = await api.getItemPath(folderId);
            setFolderPath(pathData.path || []);
        } catch (err) {
            console.error('Error loading folder path:', err);
            setFolderPath([]);
        }
    };

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/');
            return;
        }

        if (!folderName) {
            setError('No folder name provided');
            setLoading(false);
            return;
        }

        // Find the folder in the current files list
        const foundFolder = files.find(f => f.title === folderName && f.is_folder);
        
        if (foundFolder) {
            setFolder(foundFolder);
            loadFolderContents(foundFolder.id);
            loadFolderPath(foundFolder.id);
        } else {
            // If not found in current files, try to search for it
            searchForFolder(folderName);
        }
    }, [folderName, files, isAuthenticated, navigate, searchForFolder]);

    const handleRefresh = () => {
        if (folder) {
            loadFolderContents(folder.id);
        } else if (folderName) {
            searchForFolder(folderName);
        }
    };

    const handleFileClick = (file) => {
        if (file.is_folder) {
            // Navigate to folder opening
            navigate(`/open?folder_name=${encodeURIComponent(file.title)}`);
        } else {
            // Navigate to file preview
            navigate(`/view?filename=${encodeURIComponent(file.title)}`);
        }
    };

    const handlePathClick = (index) => {
        // Navigate to the folder at the specified index in the path
        const targetFolderName = folderPath[index];
        navigate(`/open?folder_name=${encodeURIComponent(targetFolderName)}`);
    };

    const handleCreateFolder = async (folderName) => {
        try {
            await createFolder(folderName);
            await loadFolderContents(folder.id);
        } catch (error) {
            console.error('Error creating folder:', error);
            throw error;
        }
    };

    const handleUploadFiles = async (files) => {
        try {
            for (const file of files) {
                await addFiles({ file, title: file.name, type: 'file' });
            }
            await loadFolderContents(folder.id);
        } catch (error) {
            console.error('Error uploading files:', error);
            throw error;
        }
    };

    if (!isAuthenticated) {
        return null;
    }

    if (loading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <div className="text-center">
                    <Refresh className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                    <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        Loading folder contents...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <div className="text-center max-w-md mx-auto p-6">
                    <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
                        <h2 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                            Folder Not Found
                        </h2>
                        <p className={`mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                            {error}
                        </p>
                        <div className="flex space-x-3 justify-center">
                            <button
                                onClick={() => navigate(-1)}
                                className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                                    theme === 'dark' 
                                        ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' 
                                        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                                } transition-colors`}
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Go Back</span>
                            </button>
                            <button
                                onClick={handleRefresh}
                                className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                                    theme === 'dark' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-blue-500 text-white hover:bg-blue-600'
                                } transition-colors`}
                            >
                                <Refresh className="w-4 h-4" />
                                <span>Refresh</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
            {/* Header */}
            <div className={`border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                <div className="px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => navigate(-1)}
                                className={`p-2 rounded-lg ${
                                    theme === 'dark' 
                                        ? 'hover:bg-gray-700 text-gray-300' 
                                        : 'hover:bg-gray-100 text-gray-600'
                                } transition-colors`}
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div className="flex items-center space-x-3">
                                <Folder className={`w-6 h-6 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-500'}`} />
                                <div>
                                    <h1 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                                        {folder?.title || folderName}
                                    </h1>
                                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {folderFiles.length} item{folderFiles.length !== 1 ? 's' : ''}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className={`px-3 py-2 rounded-lg flex items-center space-x-2 ${
                                    theme === 'dark' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-blue-500 text-white hover:bg-blue-600'
                                } transition-colors`}
                            >
                                <Plus className="w-4 h-4" />
                                <span>New Folder</span>
                            </button>
                            <button
                                onClick={() => setShowUploadModal(true)}
                                className={`px-3 py-2 rounded-lg flex items-center space-x-2 ${
                                    theme === 'dark' 
                                        ? 'bg-green-600 text-white hover:bg-green-700' 
                                        : 'bg-green-500 text-white hover:bg-green-600'
                                } transition-colors`}
                            >
                                <Plus className="w-4 h-4" />
                                <span>Upload</span>
                            </button>
                            <button
                                onClick={handleRefresh}
                                className={`p-2 rounded-lg ${
                                    theme === 'dark' 
                                        ? 'hover:bg-gray-700 text-gray-300' 
                                        : 'hover:bg-gray-100 text-gray-600'
                                } transition-colors`}
                            >
                                <Refresh className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    
                    {/* Breadcrumb */}
                    <div className="mt-3">
                        <Breadcrumb path={folderPath} onPathClick={handlePathClick} />
                    </div>
                </div>
            </div>

            {/* Folder Contents */}
            <div className="p-6">
                {folderFiles.length === 0 ? (
                    <div className="text-center py-12">
                        <Folder className={`w-16 h-16 mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
                        <h3 className={`text-lg font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                            This folder is empty
                        </h3>
                        <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            Upload files or create folders to get started
                        </p>
                    </div>
                ) : (
                    <div>
                        {viewMode === 'grid' ? (
                            <FileGrid files={folderFiles} onFileClick={handleFileClick} />
                        ) : (
                            <FileList files={folderFiles} onFileClick={handleFileClick} />
                        )}
                    </div>
                )}
            </div>

            {/* Modals */}
            <CreateModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onCreateFolder={handleCreateFolder}
            />
            
            <UploadModal
                isOpen={showUploadModal}
                onClose={() => setShowUploadModal(false)}
                onUpload={handleUploadFiles}
            />
        </div>
    );
};

export default FolderOpen;