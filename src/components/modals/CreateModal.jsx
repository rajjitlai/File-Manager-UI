import React, { useState } from 'react';
import { useFiles } from '../../contexts/FileContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';

const CreateFolderModal = ({ isOpen, onClose, onCreateFolder }) => {
    const { createFolder: contextCreateFolder } = useFiles();
    const { darkMode } = useTheme();
    const [folderName, setFolderName] = useState('');
    const [error, setError] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!folderName.trim()) {
            setError('Folder name is required');
            return;
        }

        if (folderName.trim().length > 255) {
            setError('Folder name is too long');
            return;
        }

        // Check for invalid characters
        const invalidChars = /[<>:"/\\|?*]/g;
        if (invalidChars.test(folderName)) {
            setError('Folder name contains invalid characters');
            return;
        }

        setIsCreating(true);
        setError('');

        try {
            if (onCreateFolder) {
                await onCreateFolder(folderName.trim());
            } else {
                await contextCreateFolder(folderName.trim());
            }
            handleClose();
        } catch (err) {
            setError('Failed to create folder. Please try again.');
        } finally {
            setIsCreating(false);
        }
    };

    const handleClose = () => {
        if (!isCreating) {
            setFolderName('');
            setError('');
            onClose();
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSubmit(e);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Create New Folder">
            <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            Folder Name
                        </label>
                        <Input
                            type="text"
                            value={folderName}
                            onChange={(e) => setFolderName(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Enter folder name"
                            disabled={isCreating}
                            error={!!error}
                            autoFocus
                        />
                        {error && (
                            <p className="text-red-500 text-sm mt-2">{error}</p>
                        )}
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
                            disabled={isCreating || !folderName.trim()}
                        >
                            {isCreating ? 'Creating...' : 'Create Folder'}
                        </Button>
                    </div>
                </form>

                <div className={`mt-4 p-3 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        <strong>Note:</strong> Folder names cannot contain the following characters: {'< > : " / \\ | ? *'}
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default CreateFolderModal;