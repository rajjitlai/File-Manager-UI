import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { FILE_TYPES } from '../utils/constants';
import { api } from '../utils/api';
import { FiArrowLeft as ArrowLeft, FiSave as Save, FiX as X, FiFile as FileIcon } from 'react-icons/fi';

const FileEditor = () => {
  const { fileId } = useParams();
  const { files, refresh } = useFiles();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [file, setFile] = React.useState(null);
  const [content, setContent] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState(null);

  React.useEffect(() => {
    const loadFile = async () => {
      // Find the file with the given fileId
      const foundFile = files.find(f => f.id === fileId);
      if (foundFile) {
        setFile(foundFile);

        // Try to load actual file content
        try {
          const response = await api.getFileContent(fileId);
          setContent(response.content);
        } catch (error) {
          console.error('Error loading file content:', error);
          // Fallback to placeholder if file is not a text file or doesn't exist
          setContent(`// Content of ${foundFile.title}\n\nThis file could not be loaded as text content.\n\nIt may be a binary file or the file content is not available.`);
        }
      }
      setIsLoading(false);
    };

    loadFile();
  }, [fileId, files]);

  const handleSave = async () => {
    if (!file) return;

    setIsSaving(true);
    setSaveError(null);

    try {
      // Save the file content to the server
      await api.updateFileContent(fileId, content);

      // Refresh the file list to get updated metadata
      await refresh();

      // Navigate back to the previous page
      navigate(-1);
    } catch (error) {
      setSaveError('Failed to save file. Please try again.');
      console.error('Error saving file:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const getFileIcon = () => {
    if (!file) return null;

    const extension = file.title.split('.').pop().toLowerCase();
    const fileType = FILE_TYPES.find(type => type.extensions.includes(extension));

    const Icon = fileType?.icon || FileIcon;
    const color = fileType?.color || '#94a3b8';

    return <Icon className="w-5 h-5" style={{ color }} />;
  };

  if (isLoading) {
    return (
      <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Loading Screen */}
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <h2 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Loading file...</h2>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!file) {
    return (
      <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* File Not Found Screen */}
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className={`w-20 h-20 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`}>
                <X className="w-full h-full" />
              </div>
              <h2 className="text-xl font-bold mb-2">File Not Found</h2>
              <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-6`}>The requested file could not be found or may have been deleted.</p>
              <button
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
                onClick={() => navigate('/')}
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                className={`p-2 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'} rounded-lg transition-colors`}
                onClick={() => navigate(-1)}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-2">
                {getFileIcon()}
                <h1 className="text-lg font-medium truncate">{file.title}</h1>
              </div>
            </div>
            <button
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${isSaving
                ? 'bg-primary-300 text-primary-800 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700 text-white'
                }`}
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save</span>
                </>
              )}
            </button>
          </div>

          {saveError && (
            <div className={`mt-2 ${theme === 'dark' ? 'bg-red-900/20 text-red-400' : 'bg-red-50 text-red-600'} text-sm px-3 py-2 rounded-md`}>
              {saveError}
            </div>
          )}
        </header>

        {/* Editor Content */}
        <div className="flex-1 overflow-hidden">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={`w-full h-full ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'} border-none outline-none p-6 text-sm font-mono resize-none focus:ring-0`}
            placeholder="Edit your file content here..."
            spellCheck={false}
          />
        </div>

        {/* Footer */}
        <footer className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-white border-gray-200 text-gray-500'} border-t px-6 py-2 text-xs`}>
          <div className="flex items-center justify-between">
            <span>Press Ctrl+S to save</span>
            <span>{content.length} characters</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default FileEditor;