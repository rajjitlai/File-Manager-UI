import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { api } from '../utils/api.js';
import { FiArrowLeft as ArrowLeft, FiEdit as Edit, FiEye as View, FiDownload as Download, FiX as X, FiRefreshCw as Refresh } from 'react-icons/fi';
import PreviewModal from '../components/modals/PreviewModal.jsx';

const FileView = () => {
    const { id } = useParams(); // Could be path or ID
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { files, refresh } = useFiles();
    const { theme } = useTheme();

    const [file, setFile] = useState(null);
    const [content, setContent] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState(searchParams.get('mode') || 'view'); // 'view' or 'edit'
    const [showPreviewModal, setShowPreviewModal] = useState(false);

    const fileNameFromQuery = searchParams.get('filename');

    const isTextFile = (file) => {
        if (!file || file.is_folder) return false;
        const title = file.title || '';
        const textExtensions = ['.txt', '.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.h', '.css', '.html', '.xml', '.json', '.md', '.yml', '.yaml', '.sql', '.sh', '.bat', '.ps1'];
        const extension = '.' + title.split('.').pop().toLowerCase();
        return textExtensions.includes(extension) || file.mime_type?.startsWith('text/');
    };

    const loadFileData = useCallback(async (targetFile) => {
        setFile(targetFile);
        
        // If it's a text file and we're not just in simple preview mode (or if we want content anyway)
        if (isTextFile(targetFile)) {
            try {
                const contentData = await api.getFileContent(targetFile.path || targetFile.title);
                setContent(contentData.content);
            } catch (err) {
                console.error('Error loading file content:', err);
                setContent('// File content could not be loaded');
            }
        }
        
        // For non-text files or if we want the specialized preview modal
        if (!isTextFile(targetFile)) {
            setShowPreviewModal(true);
        }
    }, []);

    useEffect(() => {
        const findAndLoadFile = async () => {
            setIsLoading(true);
            setError(null);

            try {
                let foundFile = null;
                const identifier = id || fileNameFromQuery;

                if (!identifier) {
                    setError('No file specified');
                    setIsLoading(false);
                    return;
                }

                // 1. Try to find in context first
                foundFile = files.find(f => 
                    (f.id.toString() === identifier) || 
                    (f.title === identifier) || 
                    (f.path === identifier)
                );

                // 2. If not found, fetch from API
                if (!foundFile) {
                    try {
                        const results = await api.getItems({ q: identifier });
                        foundFile = results.find(f => !f.is_folder && (f.title === identifier || f.path === identifier));
                    } catch (apiErr) {
                        console.error('API search failed:', apiErr);
                    }
                }

                if (foundFile) {
                    await loadFileData(foundFile);
                } else {
                    setError(`File "${identifier}" not found`);
                }
            } catch (err) {
                console.error('Error in FileView:', err);
                setError('An error occurred while loading the file');
            } finally {
                setIsLoading(false);
            }
        };

        findAndLoadFile();
    }, [id, fileNameFromQuery, files, navigate, loadFileData]);

    const handleSave = async () => {
        if (!file) return;
        try {
            await api.updateFileContent(file.path || file.title, content);
            await refresh();
            setViewMode('view');
            
            const newParams = new URLSearchParams(searchParams);
            newParams.set('mode', 'view');
            navigate(`?${newParams.toString()}`, { replace: true });
        } catch (err) {
            console.error('Error saving file:', err);
            alert('Failed to save file');
        }
    };

    const toggleMode = (newMode) => {
        setViewMode(newMode);
        const newParams = new URLSearchParams(searchParams);
        newParams.set('mode', newMode);
        navigate(`?${newParams.toString()}`, { replace: true });
    };

    const handleDownload = () => {
        if (file) {
            api.downloadFile(file.path || file.title, file.title);
        }
    };

    if (isLoading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-800'}`}>
                <div className="text-center">
                    <Refresh className="w-10 h-10 animate-spin mx-auto mb-4 text-blue-500" />
                    <p>Loading file...</p>
                </div>
            </div>
        );
    }

    if (error || !file) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-800'}`}>
                <div className="text-center max-w-md p-8 rounded-lg shadow-lg bg-white dark:bg-gray-800">
                    <X className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">File Not Found</h2>
                    <p className="mb-6 opacity-70">{error || 'The requested file could not be located.'}</p>
                    <button onClick={() => navigate('/')} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`flex flex-col h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
            {/* Toolbar */}
            <header className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-6 py-3 flex items-center justify-between shadow-sm z-10`}>
                <div className="flex items-center space-x-4">
                    <button onClick={() => navigate(-1)} className={`p-2 rounded-full transition-colors ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-lg font-semibold truncate max-w-md">{file.title}</h1>
                        <p className="text-xs opacity-50">Path: {file.path || '/'}</p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    {isTextFile(file) && (
                        <>
                            <button
                                onClick={() => toggleMode('view')}
                                className={`p-2 rounded-lg transition-colors ${viewMode === 'view' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                                title="View Mode"
                            >
                                <View className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => toggleMode('edit')}
                                className={`p-2 rounded-lg transition-colors ${viewMode === 'edit' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                                title="Edit Mode"
                            >
                                <Edit className="w-5 h-5" />
                            </button>
                        </>
                    )}
                    <button
                        onClick={handleDownload}
                        className={`p-2 rounded-lg transition-colors hover:bg-gray-200 dark:hover:bg-gray-700`}
                        title="Download"
                    >
                        <Download className="w-5 h-5" />
                    </button>
                    {viewMode === 'edit' && (
                        <button
                            onClick={handleSave}
                            className="ml-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                        >
                            Save Changes
                        </button>
                    )}
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 overflow-hidden relative">
                {isTextFile(file) ? (
                    viewMode === 'edit' ? (
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className={`w-full h-full p-8 font-mono text-sm border-none outline-none resize-none ${theme === 'dark' ? 'bg-gray-950 text-gray-300' : 'bg-white text-gray-800'}`}
                            spellCheck="false"
                        />
                    ) : (
                        <div className={`w-full h-full p-8 overflow-auto font-mono text-sm whitespace-pre-wrap ${theme === 'dark' ? 'bg-gray-950 text-gray-300' : 'bg-white text-gray-800'}`}>
                            {content || <span className="opacity-30 italic">No content to display</span>}
                        </div>
                    )
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center p-12">
                            <div className="text-6xl mb-4">📄</div>
                            <h3 className="text-xl font-medium mb-4">Preview not available for this file type</h3>
                            <button onClick={handleDownload} className="px-6 py-2 bg-blue-600 text-white rounded-lg">
                                Download to View
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* Specialized Preview Modal for Images/Videos/etc */}
            {!isTextFile(file) && (
                <PreviewModal 
                    file={file} 
                    isOpen={showPreviewModal} 
                    onClose={() => {
                        setShowPreviewModal(false);
                        navigate(-1);
                    }} 
                />
            )}
        </div>
    );
};

export default FileView;