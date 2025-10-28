import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api.js';

const FileContext = createContext();

const FileProvider = ({ children }) => {
  const [files, setFiles] = useState([]);
  const [currentPath, setCurrentPath] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Refresh function with useCallback to prevent unnecessary re-renders
  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log('Refreshing with currentFolderId:', currentFolderId, 'Type:', typeof currentFolderId);
      // For ACE_DB, we use path instead of folder ID
      const path = currentFolderId !== null ? currentFolderId : '';
      console.log('API params:', { path });
      const response = await api.getItems(path);
      setFiles(response.data);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentFolderId]);

  // Fetch files when the component mounts
  useEffect(() => {
    refresh();
  }, [refresh]);

  const addFiles = async (newFiles) => {
    try {
      setIsLoading(true);
      await api.createItem({ ...newFiles, type: 'file' }, currentFolderId);
      await refresh();
    } catch (error) {
      console.error('Error adding files:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteFiles = async (fileIds) => {
    try {
      setIsLoading(true);
      // For ACE_DB, we need both the ID and the path
      for (const file of files) {
        if (fileIds.includes(file.id)) {
          await api.deleteItem(file.path, file.path);
        }
      }
      await refresh();
      setSelectedFiles(selectedFiles.filter(id => !fileIds.includes(id)));
    } catch (error) {
      console.error('Error deleting files:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteFile = async (fileId, filePath) => {
    try {
      setIsLoading(true);
      await api.deleteItem(fileId, filePath);
      await refresh();
      setSelectedFiles(selectedFiles.filter(id => id !== fileId));
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateFile = async (updatedFile) => {
    try {
      setIsLoading(true);
      await api.updateItem(updatedFile.id, updatedFile, updatedFile.path);
      await refresh();
    } catch (error) {
      console.error('Error updating file:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFileStar = async (fileId) => {
    try {
      setIsLoading(true);
      // ACE_DB doesn't support starring, so we'll just refresh
      await refresh();
    } catch (error) {
      console.error('Error toggling file star:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const createFolder = async (folderName) => {
    try {
      await api.createItem({
        name: folderName,
        type: 'folder'
      }, currentFolderId);
      // Use a small delay to prevent view fluctuation
      setTimeout(() => {
        refresh();
      }, 100);
    } catch (error) {
      console.error('Error creating folder:', error);
      throw error;
    }
  };

  const createFile = async (fileName, content = '') => {
    try {
      await api.createItem({
        name: fileName,
        content: content,
        type: 'file'
      }, currentFolderId);
      // Use a small delay to prevent view fluctuation
      setTimeout(() => {
        refresh();
      }, 100);
    } catch (error) {
      console.error('Error creating file:', error);
      throw error;
    }
  };

  const selectFile = (fileId) => {
    if (selectedFiles.includes(fileId)) {
      setSelectedFiles(selectedFiles.filter(id => id !== fileId));
    } else {
      setSelectedFiles([...selectedFiles, fileId]);
    }
  };

  const isSelected = (fileId) => {
    return selectedFiles.includes(fileId);
  };

  const clearSelection = () => {
    setSelectedFiles([]);
  };

  // Folder navigation functions
  const navigateToFolder = async (folderId) => {
    if (folderId === currentFolderId) return; // Prevent unnecessary navigation

    try {
      // Update the current folder ID first
      setCurrentFolderId(folderId);
      
      // Refresh the file list for the new folder
      await refresh();
      
      // Update the path after successful navigation
      if (folderId === null) {
        // Navigating to root
        setCurrentPath([]);
      } else {
        // For ACE_DB, we'll use a simple approach
        try {
          // Find the folder in the current files list
          const folder = files.find(f => f.id === folderId);
          if (folder) {
            setCurrentPath([folder.title]);
          }
        } catch (pathError) {
          console.error('Failed to get folder path:', pathError);
          // Fallback: use the folder name from current files
          const folder = files.find(f => f.id === folderId);
          if (folder) {
            setCurrentPath([folder.title]);
          }
        }
      }
    } catch (error) {
      console.error('Failed to navigate to folder:', error);
      // Revert to previous state on error
      setCurrentFolderId(currentFolderId);
    }
  };

  const navigateToPath = async (index) => {
    if (index < 0 || index > currentPath.length) return;

    try {
      // If index is 0, go back to root
      if (index === 0) {
        setCurrentFolderId(null);
        setCurrentPath([]);
      } else {
        // For breadcrumb navigation, we need to find the folder ID at the specified index
        // This is a simplified approach - in a real implementation, you'd want to maintain
        // a mapping of path segments to folder IDs
        setCurrentFolderId(null); // Reset to root for now
        setCurrentPath(currentPath.slice(0, index));
      }

      await refresh();
    } catch (error) {
      console.error('Failed to navigate to path:', error);
    }
  };

  // Get files for the current view
  const getCurrentFiles = () => {
    if (!searchTerm) {
      return files;
    }
    return files.filter(file =>
      file.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getDynamicPath = async (folderId) => {
    // For ACE_DB, we'll try to get the actual path from the API
    try {
      if (folderId === null || folderId === undefined) {
        return [];
      }
      
      // Try to get the path from the API
      // For now, we'll return an empty array as we don't have a specific endpoint
      // This will be updated when the backend provides a proper path endpoint
      return [];
    } catch (error) {
      console.error('Failed to get dynamic path:', error);
      return [];
    }
  };

  const value = {
    files,
    getCurrentFiles,
    currentPath,
    currentFolderId,
    selectedFiles,
    isSelected,
    viewMode,
    searchTerm,
    isLoading,
    addFiles,
    deleteFiles,
    deleteFile,
    updateFile,
    toggleFileStar,
    createFolder,
    createFile,
    selectFile,
    clearSelection,
    setViewMode,
    setSearchTerm,
    refresh,
    navigateToFolder,
    navigateToPath,
    getDynamicPath
  };

  return (
    <FileContext.Provider value={value}>
      {children}
    </FileContext.Provider>
  );
};

const useFiles = () => {
  const context = useContext(FileContext);
  if (!context) {
    throw new Error('useFiles must be used within a FileProvider');
  }
  return context;
};

export { FileProvider, useFiles };