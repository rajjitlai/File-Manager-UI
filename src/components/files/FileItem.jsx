import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFiles } from '../../contexts/FileContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
// import { FILE_TYPES } from '../../utils/constants'; // Not used anymore
import { FiFile, FiFileText, FiFolder, FiImage, FiStar, FiEdit, FiTrash2 } from 'react-icons/fi';

const FileItem = ({ file, viewMode = 'grid', onFileClick }) => {
  const navigate = useNavigate();
  const { isSelected, toggleFileStar, deleteFile } = useFiles();
  const { theme } = useTheme();
  const [isEditing, setIsEditing] = React.useState(false);
  const [editName, setEditName] = React.useState(file.title);

  const getFileIcon = () => {
    // Check if it's a folder first
    if (file.is_folder) {
      return <FiFolder size={24} className="text-blue-500" />;
    }

    // Determine file type based on mime_type or filename extension
    const mimeType = file.mime_type || '';
    const filename = file.title || '';

    if (mimeType.startsWith('image/')) {
      return <FiImage size={24} className="text-green-500" />;
    } else if (mimeType.startsWith('text/') || filename.endsWith('.txt') || filename.endsWith('.md')) {
      return <FiFileText size={24} className="text-red-500" />;
    } else if (filename.endsWith('.pdf') || filename.endsWith('.doc') || filename.endsWith('.docx')) {
      return <FiFileText size={24} className="text-red-500" />;
    } else {
      return <FiFile size={24} className="text-gray-500" />;
    }
  };

  const handleFileClick = (e) => {
    if (onFileClick) {
      onFileClick(file);
    } else {
      // Fallback to default behavior
      if (file.is_folder) {
        navigate(`/folder/${encodeURIComponent(file.path || file.title)}`);
      } else {
        navigate(`/file/${encodeURIComponent(file.path || file.title)}`);
      }
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${file.title}"?`)) {
      try {
        await deleteFile(file.id);
      } catch (error) {
        console.error('Error deleting file:', error);
        alert('Failed to delete file. Please try again.');
      }
    }
  };

  const handleEditStart = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleEditSave = () => {
    // In a real app, we would call an API to update the file name
    setIsEditing(false);
  };

  const handleEditBlur = () => {
    handleEditSave();
  };

  const handleStarToggle = (e) => {
    e.stopPropagation();
    toggleFileStar(file.id);
  };

  return (
    <div
      className={`
        ${viewMode === 'grid'
          ? `${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow`
          : `flex items-center p-2 hover:bg-${theme === 'dark' ? 'gray-800' : 'gray-100'} rounded`
        }
        ${isSelected(file.id) ? 'ring-2 ring-blue-500' : ''}
        cursor-pointer
      `}
      onClick={handleFileClick}
    >
      {viewMode === 'grid' && (
        <div className="flex flex-col items-center text-center">
          <div className="mb-3">
            {getFileIcon()}
          </div>
          <div className="w-full relative">
            {isEditing ? (
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleEditBlur}
                onKeyDown={(e) => e.key === 'Enter' && handleEditSave()}
                className={`w-full text-center border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'border-gray-600 bg-gray-700' : 'border-gray-300 bg-white'}`}
                autoFocus
              />
            ) : (
              <p className={`text-sm font-medium truncate mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{file.title}</p>
            )}
            <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{new Date(file.updated_at).toLocaleDateString()}</p>
          </div>
          <div className="flex space-x-1 mt-2">
            {!file.is_folder && (
              <button
                className={`p-1 rounded-full hover:bg-${theme === 'dark' ? 'gray-700' : 'gray-100'}`}
                onClick={handleEditStart}
                title="Edit"
              >
                <FiEdit size={16} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} />
              </button>
            )}
            <button
              className={`p-1 rounded-full hover:bg-${theme === 'dark' ? 'gray-700' : 'gray-100'}`}
              onClick={handleStarToggle}
              title={file.starred ? 'Unstar' : 'Star'}
            >
              {file.starred ? (
                <FiStar size={16} className="text-yellow-500 fill-yellow-500" />
              ) : (
                <FiStar size={16} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-400'} />
              )}
            </button>
            <button
              className={`p-1 rounded-full hover:bg-${theme === 'dark' ? 'gray-700' : 'gray-100'}`}
              onClick={handleDelete}
              title="Delete"
            >
              <FiTrash2 size={16} className={theme === 'dark' ? 'text-red-400' : 'text-red-500'} />
            </button>
          </div>
        </div>
      )}

      {viewMode === 'list' && (
        <div className="flex items-center w-full">
          <div className="mr-3">
            {getFileIcon()}
          </div>
          <div className="flex-1">
            {isEditing ? (
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleEditBlur}
                onKeyDown={(e) => e.key === 'Enter' && handleEditSave()}
                className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark' ? 'border-gray-600 bg-gray-700' : 'border-gray-300 bg-white'}`}
                autoFocus
              />
            ) : (
              <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{file.title}</span>
            )}
          </div>
          <div className={`text-sm mr-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            {new Date(file.updated_at).toLocaleDateString()}
          </div>
          <div className={`text-sm mr-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            {file.size_bytes ? `${(file.size_bytes / 1024).toFixed(1)} KB` : '--'}
          </div>
          <div className="flex space-x-2">
            {!file.is_folder && (
              <button
                className={`p-1 rounded-full hover:bg-${theme === 'dark' ? 'gray-700' : 'gray-100'}`}
                onClick={handleEditStart}
                title="Edit"
              >
                <FiEdit size={16} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} />
              </button>
            )}
            <button
              className={`p-1 rounded-full hover:bg-${theme === 'dark' ? 'gray-700' : 'gray-100'}`}
              onClick={handleStarToggle}
              title={file.starred ? 'Unstar' : 'Star'}
            >
              {file.starred ? (
                <FiStar size={16} className="text-yellow-500 fill-yellow-500" />
              ) : (
                <FiStar size={16} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-400'} />
              )}
            </button>
            <button
              className={`p-1 rounded-full hover:bg-${theme === 'dark' ? 'gray-700' : 'gray-100'}`}
              onClick={handleDelete}
              title="Delete"
            >
              <FiTrash2 size={16} className={theme === 'dark' ? 'text-red-400' : 'text-red-500'} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileItem;