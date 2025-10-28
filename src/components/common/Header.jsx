import React from 'react';
import {
    FiSearch as Search,
    FiUpload as Upload,
    FiPlus as Plus,
    FiTrash2 as Trash2,
    FiGrid as Grid3x3,
    FiList as List,
    FiMoon as Moon,
    FiSun as Sun
} from 'react-icons/fi';
import { useFiles } from '../../contexts/FileContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import { VIEW_MODES } from '../../utils/constants';
import Breadcrumb from './Breadcrumb.jsx';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';

const Header = ({ onUpload, onCreateFolder, onCreateFile, onToggleSidebar }) => {
    const { theme, toggleTheme } = useTheme();
    const {
        searchTerm,
        setSearchTerm,
        viewMode,
        setViewMode,
        selectedFiles,
        deleteFiles,
        clearSelection
    } = useFiles();

    const handleDeleteSelected = () => {
        if (window.confirm(`Delete ${selectedFiles.length} selected file(s)?`)) {
            deleteFiles(selectedFiles);
        }
    };

    return (
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-sm border-b`}>
            {/* Breadcrumb Section */}
            <div className={`px-4 sm:px-6 py-4 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'} border-b`}>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        {/* Mobile hamburger */}
                        <button
                            onClick={onToggleSidebar}
                            className={`md:hidden p-2 rounded-lg hover:${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}
                            aria-label="Open sidebar"
                        >
                            <span className="block w-5 h-0.5 bg-current mb-1"></span>
                            <span className="block w-5 h-0.5 bg-current mb-1"></span>
                            <span className="block w-5 h-0.5 bg-current"></span>
                        </button>
                        <Breadcrumb />
                    </div>

                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-xs sm:max-w-sm md:max-w-md">
                        <Search className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
                        <Input
                            type="text"
                            placeholder="Search files and folders..."
                            className="pl-10 pr-4 py-2 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Toolbar Section */}
            <div className="px-4 sm:px-6 py-3">
                <div className="flex items-center justify-between gap-3">
                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <Button
                            variant="primary"
                            onClick={onUpload}
                            className="flex items-center space-x-2"
                        >
                            <Upload className="w-4 h-4" />
                            <span>Upload</span>
                        </Button>

                        <Button
                            variant="secondary"
                            onClick={onCreateFolder}
                            className="flex items-center space-x-2"
                        >
                            <Plus className="w-4 h-4" />
                            <span>New Folder</span>
                        </Button>

                        <Button
                            variant="secondary"
                            onClick={onCreateFile}
                            className="flex items-center space-x-2"
                        >
                            <Plus className="w-4 h-4" />
                            <span>New File</span>
                        </Button>

                        {selectedFiles.length > 0 && (
                            <Button
                                variant="danger"
                                onClick={handleDeleteSelected}
                                className="flex items-center space-x-2"
                            >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete ({selectedFiles.length})</span>
                            </Button>
                        )}

                        {selectedFiles.length > 0 && (
                            <Button
                                variant="outline"
                                onClick={clearSelection}
                                className={`${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`}
                            >
                                Clear Selection
                            </Button>
                        )}
                    </div>

                    {/* View Toggle and Theme Toggle */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            className={`p-2 rounded-lg transition duration-200 ${theme === 'dark'
                                ? 'bg-gray-700 text-yellow-300'
                                : 'bg-gray-100 text-gray-600'}`}
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            {theme === 'dark' ? (
                                <Sun className="w-5 h-5" />
                            ) : (
                                <Moon className="w-5 h-5" />
                            )}
                        </button>

                        <div className="hidden sm:flex items-center space-x-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode(VIEW_MODES.GRID)}
                                className={`p-2 rounded-lg transition duration-200 ${viewMode === VIEW_MODES.GRID
                                    ? 'bg-white dark:bg-gray-600 text-primary-700 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'}
                                `}
                                title="Grid View"
                            >
                                <Grid3x3 className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewMode(VIEW_MODES.LIST)}
                                className={`p-2 rounded-lg transition duration-200 ${viewMode === VIEW_MODES.LIST
                                    ? 'bg-white dark:bg-gray-600 text-primary-700 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'}
                                `}
                                title="List View"
                            >
                                <List className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Selection Info */}
                {selectedFiles.length > 0 && (
                    <div className={`mt-3 px-4 py-2 ${theme === 'dark' ? 'bg-blue-900 bg-opacity-30 border-blue-800' : 'bg-blue-50 border-blue-200'} border rounded-lg`}>
                        <p className={`text-sm ${theme === 'dark' ? 'text-blue-300' : 'text-blue-700'}`}>
                            {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Header;