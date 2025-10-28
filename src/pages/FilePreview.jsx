import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import { api } from '../utils/api.js';
import PreviewModal from '../components/modals/PreviewModal.jsx';
import { FiArrowLeft as ArrowLeft, FiRefreshCw as Refresh } from 'react-icons/fi';

const FilePreview = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { files } = useFiles();
    const { theme } = useTheme();
    
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showPreview, setShowPreview] = useState(false);

    const filename = searchParams.get('filename');

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/');
            return;
        }

        if (!filename) {
            setError('No filename provided');
            setLoading(false);
            return;
        }

        // Find the file in the current files list
        const foundFile = files.find(f => f.title === filename && !f.is_folder);
        
        if (foundFile) {
            setFile(foundFile);
            setShowPreview(true);
            setLoading(false);
        } else {
            // If not found in current files, try to search for it
            searchForFile(filename);
        }
    }, [filename, files, isAuthenticated, navigate]);

    const searchForFile = async (searchFilename) => {
        try {
            setLoading(true);
            const searchResults = await api.getItems({ q: searchFilename });
            const foundFile = searchResults.find(f => f.title === searchFilename && !f.is_folder);
            
            if (foundFile) {
                setFile(foundFile);
                setShowPreview(true);
            } else {
                setError(`File "${searchFilename}" not found`);
            }
        } catch (err) {
            console.error('Error searching for file:', err);
            setError('Failed to search for file');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setShowPreview(false);
        navigate(-1); // Go back to previous page
    };

    const handleRefresh = () => {
        if (filename) {
            searchForFile(filename);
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
                        Loading file preview...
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
                            File Not Found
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
                            <div>
                                <h1 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                                    File Preview
                                </h1>
                                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {filename}
                                </p>
                            </div>
                        </div>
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
            </div>

            {/* Preview Modal */}
            {file && (
                <PreviewModal 
                    file={file} 
                    isOpen={showPreview} 
                    onClose={handleClose} 
                />
            )}
        </div>
    );
};

export default FilePreview;