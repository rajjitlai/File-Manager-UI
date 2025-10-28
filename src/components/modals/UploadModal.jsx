import React, { useRef, useState } from 'react';
import { FiUpload as Upload, FiX as X, FiFile as File } from 'react-icons/fi';
import { useFiles } from '../../contexts/FileContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import { formatFileSize } from '../../utils/fileUtils';
import { api } from '../../utils/api';
import { MAX_FILE_SIZE } from '../../utils/constants';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';

const UploadModal = ({ isOpen, onClose, onUpload }) => {
    const { refresh } = useFiles();
    const { darkMode } = useTheme();
    const fileInputRef = useRef(null);
    const [dragActive, setDragActive] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isUploading, setIsUploading] = useState(false);

    const handleFiles = (files) => {
        const fileList = Array.from(files);
        const validFiles = [];
        const errors = [];

        fileList.forEach(file => {
            // Check file size only if there's a limit (not Infinity)
            if (MAX_FILE_SIZE !== Infinity && file.size > MAX_FILE_SIZE) {
                errors.push(`${file.name} is too large (max ${formatFileSize(MAX_FILE_SIZE)})`);
            } else {
                validFiles.push(file);
            }
        });

        if (errors.length > 0) {
            alert(`Upload errors:\n${errors.join('\n')}`);
        }

        setSelectedFiles(validFiles);
    };

    const handleFileInputChange = (e) => {
        if (e.target.files?.length > 0) {
            handleFiles(e.target.files);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files?.length > 0) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleUpload = async () => {
        if (selectedFiles.length === 0) return;

        setIsUploading(true);

        try {
            if (onUpload) {
                await onUpload(selectedFiles);
            } else {
                for (const file of selectedFiles) {
                    await api.createItem({ title: file.name, description: '', file, type: 'file' });
                }
                await refresh();
            }

            // Reset state
            setSelectedFiles([]);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            onClose();
        } catch (error) {
            console.error('Upload error:', error);
            alert('Failed to upload files. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    const removeFile = (index) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleClose = () => {
        if (!isUploading) {
            setSelectedFiles([]);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            onClose();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Upload Files" size="lg">
            <div className="p-6">
                {/* Drop Zone */}
                <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-600'
                        : darkMode ? 'border-gray-700 hover:border-gray-600' : 'border-gray-300 hover:border-gray-400'
                        }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <Upload className={`w-12 h-12 mx-auto mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-400'}`} />
                    <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        {dragActive
                            ? 'Drop files here to upload'
                            : 'Drag and drop files here, or click to browse'
                        }
                    </p>

                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileInputChange}
                        className="hidden"
                        accept="*/*"
                    />

                    <Button
                        variant="primary"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                    >
                        Choose Files
                    </Button>

                    <p className={`text-sm mt-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {/* Show appropriate message based on file size limit */}
                        {MAX_FILE_SIZE === Infinity 
                            ? 'No file size limit' 
                            : `Maximum file size: ${formatFileSize(MAX_FILE_SIZE)}`}
                    </p>
                </div>

                {/* Selected Files List */}
                {selectedFiles.length > 0 && (
                    <div className="mt-6">
                        <h3 className={`text-lg font-medium mb-3 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                            Selected Files ({selectedFiles.length})
                        </h3>

                        <div className="max-h-64 overflow-y-auto space-y-2">
                            {selectedFiles.map((file, index) => (
                                <div
                                    key={index}
                                    className={`flex items-center justify-between p-3 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}
                                >
                                    <div className="flex items-center space-x-3">
                                        <File className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <p className={`text-sm font-medium truncate ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                                {file.name}
                                            </p>
                                            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                {formatFileSize(file.size)}
                                            </p>
                                        </div>
                                    </div>

                                    {!isUploading && (
                                        <button
                                            onClick={() => removeFile(index)}
                                            className={`p-1 rounded-full transition duration-200 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
                                        >
                                            <X className="w-4 h-4 text-gray-500" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Upload Button */}
                {selectedFiles.length > 0 && (
                    <div className="mt-6 flex justify-end space-x-3">
                        <Button
                            variant="outline"
                            onClick={handleClose}
                            disabled={isUploading}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleUpload}
                            disabled={isUploading}
                        >
                            {isUploading
                                ? `Uploading ${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''}...`
                                : `Upload ${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''}`
                            }
                        </Button>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default UploadModal;