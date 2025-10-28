import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiHome as Home, FiChevronRight as ChevronRight } from 'react-icons/fi';
import { useTheme } from '../../contexts/ThemeContext.jsx';

const Breadcrumb = ({ path, onNavigate, onRootClick }) => {
    const navigate = useNavigate();
    const { theme } = useTheme();

    const handleHomeClick = () => {
        if (onRootClick) {
            onRootClick();
        } else {
            navigate('/');
        }
    };

    const handlePathClick = (index) => {
        if (onNavigate) {
            onNavigate(index);
        }
    };

    return (
        <nav className={`flex items-center space-x-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <button
                onClick={handleHomeClick}
                className={`flex items-center space-x-1 px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                    theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'
                }`}
            >
                <Home className="w-4 h-4" />
                <span>Home</span>
            </button>
            
            {path && path.length > 0 && (
                <>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                    {path.map((folderName, index) => (
                        <React.Fragment key={index}>
                            <button
                                onClick={() => handlePathClick(index)}
                                className={`px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                                    index === path.length - 1
                                        ? theme === 'dark' 
                                            ? 'text-white font-medium' 
                                            : 'text-gray-800 font-medium'
                                        : theme === 'dark' 
                                            ? 'text-gray-300 hover:text-white' 
                                            : 'text-gray-600 hover:text-gray-800'
                                }`}
                            >
                                {folderName}
                            </button>
                            {index < path.length - 1 && (
                                <ChevronRight className="w-4 h-4 text-gray-400" />
                            )}
                        </React.Fragment>
                    ))}
                </>
            )}
        </nav>
    );
};

export default Breadcrumb;