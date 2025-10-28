import React, { useState } from 'react';
import { useFiles } from '../../contexts/FileContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';

const CreateFileModal = ({ isOpen, onClose }) => {
    const { createFile } = useFiles();
    const { darkMode } = useTheme();
    const [fileName, setFileName] = useState('');
    const [fileContent, setFileContent] = useState('');
    const [error, setError] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!fileName.trim()) {
            setError('File name is required');
            return;
        }

        if (fileName.trim().length > 255) {
            setError('File name is too long');
            return;
        }

        // Check for invalid characters
        const invalidChars = /[<>:"/\\|?*]/g;
        if (invalidChars.test(fileName)) {
            setError('File name contains invalid characters');
            return;
        }

        setIsCreating(true);
        setError('');

        try {
            await createFile(fileName.trim(), fileContent);
            handleClose();
        } catch (err) {
            setError('Failed to create file. Please try again.');
        } finally {
            setIsCreating(false);
        }
    };

    const handleClose = () => {
        if (!isCreating) {
            setFileName('');
            setFileContent('');
            setError('');
            onClose();
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handleSubmit(e);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Create New File" size="lg">
            <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            File Name
                        </label>
                        <Input
                            type="text"
                            value={fileName}
                            onChange={(e) => setFileName(e.target.value)}
                            placeholder="Enter file name (e.g., data.txt, script.js)"
                            disabled={isCreating}
                            error={!!error}
                            autoFocus
                        />
                        {error && (
                            <p className="text-red-500 text-sm mt-2">{error}</p>
                        )}
                    </div>

                    <div>
                        <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            File Content
                        </label>
                        <textarea
                            value={fileContent}
                            onChange={(e) => setFileContent(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className={`w-full h-64 p-3 border rounded-lg resize-none ${darkMode
                                    ? 'bg-gray-800 border-gray-600 text-gray-100 focus:border-blue-500'
                                    : 'bg-white border-gray-300 text-gray-800 focus:border-blue-500'
                                } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                            placeholder="Enter file content here..."
                            disabled={isCreating}
                        />
                        <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            Press Ctrl+Enter to create the file
                        </p>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isCreating}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={isCreating || !fileName.trim()}
                        >
                            {isCreating ? 'Creating...' : 'Create File'}
                        </Button>
                    </div>
                </form>

                <div className={`mt-4 p-3 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        <strong>Note:</strong> File names cannot contain the following characters: {'< > : " / \\ | ? *'}
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default CreateFileModal;
