import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { api } from '../utils/api.js';
import { FiArrowLeft as ArrowLeft, FiEdit as Edit, FiEye as View, FiDownload as Download, FiX as X } from 'react-icons/fi';

const DynamicFileView = () => {
    const { id } = useParams(); // Get ID from route params
    const location = useLocation();
    const navigate = useNavigate();
    const { refresh } = useFiles();
    const { theme } = useTheme();

    const [file, setFile] = useState(null);
    const [content, setContent] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('view'); // 'view' or 'edit'

    // Parse the path and query parameters
    const path = location.pathname.substring(1); // Remove leading slash
    const searchParams = new URLSearchParams(location.search);
    const mode = searchParams.get('mode') || 'view';

    useEffect(() => {
        const loadFile = async () => {
            setIsLoading(true);
            setError(null);

            try {
                // If we have an ID in the route, use it directly
                if (id) {
                    // Get file by ID directly
                    const fileData = await api.getItems({ folder: id });
                    // Find the specific file in the response
                    const foundFile = fileData.find(item => item.id === parseInt(id));
                    if (foundFile) {
                        setFile(foundFile);
                        setViewMode(mode);

                        // If it's a text file, load content
                        if (isTextFile(foundFile)) {
                            try {
                                const contentData = await api.getFileContent(id);
                                setContent(contentData.content);
                            } catch (error) {
                                console.error('Error loading file content:', error);
                                setContent('// File content could not be loaded');
                            }
                        }
                    } else {
                        throw new Error('File not found');
                    }
                } else {
                    // Handle path-based lookup for backward compatibility
                    const foundFile = await findFileByPath(path);

                    if (!foundFile) {
                        setError('File not found');
                        setIsLoading(false);
                        return;
                    }

                    setFile(foundFile);
                    setViewMode(mode);

                    // If it's a text file, load content
                    if (isTextFile(foundFile)) {
                        try {
                            const contentData = await api.getFileContent(foundFile.id);
                            setContent(contentData.content);
                        } catch (error) {
                            console.error('Error loading file content:', error);
                            setContent('// File content could not be loaded');
                        }
                    }
                }
            } catch (error) {
                console.error('Error loading file:', error);
                setError('Failed to load file');
            } finally {
                setIsLoading(false);
            }
        };

        loadFile();
    }, [id, path, mode]);

    const findFileByPath = async (filePath) => {
        // Split path into segments
        const segments = filePath.split('/').filter(Boolean);

        if (segments.length === 0) return null;

        // Start from root and navigate through folders
        let currentFolderId = null;
        let currentFile = null;

        for (let i = 0; i < segments.length; i++) {
            const segment = segments[i];

            // Get items in current folder using the API service
            const items = await api.getItems({ folder: currentFolderId });

            // Find the item with matching title
            const item = items.find(item => item.title === segment);

            if (!item) {
                return null; // Path not found
            }

            if (i === segments.length - 1) {
                // This is the final segment - it's our target file
                currentFile = item;
            } else {
                // This is a folder, continue navigating
                if (item.is_folder) {
                    currentFolderId = item.id;
                } else {
                    return null; // Expected folder but found file
                }
            }
        }

        return currentFile;
    };

    const isTextFile = (file) => {
        if (!file.filename) return false;

        const textExtensions = ['.txt', '.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.h', '.css', '.html', '.xml', '.json', '.md', '.yml', '.yaml', '.sql', '.sh', '.bat', '.ps1'];
        const extension = '.' + file.title.split('.').pop().toLowerCase();

        return textExtensions.includes(extension) || file.mime_type?.startsWith('text/');
    };

    const handleSave = async () => {
        if (!file) return;

        try {
            // Save the file content using the API service
            await api.updateFileContent(file.id, content);
            
            await refresh();

            // Switch to view mode after saving
            setViewMode('view');

            // Update URL to reflect view mode
            const newSearchParams = new URLSearchParams(location.search);
            newSearchParams.set('mode', 'view');
            navigate(`${location.pathname}?${newSearchParams.toString()}`, { replace: true });
        } catch (error) {
            console.error('Error saving file:', error);
            setError('Failed to save file');
        }
    };

    const handleModeChange = (newMode) => {
        setViewMode(newMode);

        // Update URL to reflect the mode
        const newSearchParams = new URLSearchParams(location.search);
        newSearchParams.set('mode', newMode);
        navigate(`${location.pathname}?${newSearchParams.toString()}`, { replace: true });
    };

    const handleDownload = () => {
        if (file && file.filename) {
            // Use the fileUrl helper from the API service
            const downloadUrl = api.fileUrl(file.path);
            window.open(downloadUrl, '_blank');
        }
    };

    if (isLoading) {
        return (
            <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <h2 className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Loading file...</h2>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !file) {
        return (
            <div className={`flex h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <div className={`w-20 h-20 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`}>
                            <X className="w-full h-full" />
                        </div>
                        <h2 className="text-xl font-bold mb-2">File Not Found</h2>
                        <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} mb-6`}>{error || 'The requested file could not be found.'}</p>
                        <button
                            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
                            onClick={() => navigate('/')}
                        >
                            Go to Home
                        </button>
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
                                onClick={() => navigate('/')}
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div className="flex items-center space-x-2">
                                <h1 className="text-lg font-medium truncate">{file.title}</h1>
                                <span className={`text-xs px-2 py-1 rounded ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                                    {file.filename ? 'File' : 'Folder'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            {file.filename && (
                                <>
                                    <button
                                        className={`p-2 rounded-lg transition-colors ${viewMode === 'view'
                                            ? 'bg-primary-600 text-white'
                                            : theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'
                                            }`}
                                        onClick={() => handleModeChange('view')}
                                    >
                                        <View className="w-4 h-4" />
                                    </button>

                                    {isTextFile(file) && (
                                        <button
                                            className={`p-2 rounded-lg transition-colors ${viewMode === 'edit'
                                                ? 'bg-primary-600 text-white'
                                                : theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'
                                                }`}
                                            onClick={() => handleModeChange('edit')}
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                    )}

                                    <button
                                        className={`p-2 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'} rounded-lg transition-colors`}
                                        onClick={handleDownload}
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>
                                </>
                            )}

                            {viewMode === 'edit' && (
                                <button
                                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                                    onClick={handleSave}
                                >
                                    <span>Save</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className={`mt-2 ${theme === 'dark' ? 'bg-red-900/20 text-red-400' : 'bg-red-50 text-red-600'} text-sm px-3 py-2 rounded-md`}>
                            {error}
                        </div>
                    )}
                </header>

                {/* Content */}
                <div className="flex-1 overflow-hidden">
                    {file.filename ? (
                        // File content
                        isTextFile(file) && viewMode === 'edit' ? (
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className={`w-full h-full ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'} border-none outline-none p-6 text-sm font-mono resize-none focus:ring-0`}
                                placeholder="Edit your file content here..."
                                spellCheck={false}
                            />
                        ) : (
                            <div className={`h-full p-6 overflow-auto ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
                                <pre className={`text-sm font-mono whitespace-pre-wrap ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>
                                    {content || '// File content not available'}
                                </pre>
                            </div>
                        )
                    ) : (
                        // Folder view - show contents
                        <div className={`h-full p-6 ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
                            <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                This is a folder. Use the main interface to browse its contents.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <footer className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-white border-gray-200 text-gray-500'} border-t px-6 py-2 text-xs`}>
                    <div className="flex items-center justify-between">
                        <span>Path: /{path}</span>
                        <span>{content.length} characters</span>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default DynamicFileView;