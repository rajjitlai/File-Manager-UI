import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FiHome as Home,
    FiStar as Star,
    FiTrash2 as Trash2,
    FiSettings as Settings,
    FiLogOut as LogOut
} from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useFiles } from '../../contexts/FileContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import { getInitials, getRandomColor } from '../../utils/helpers';
import { api } from '../../utils/api.js';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const { navigateToPath, currentPath } = useFiles();
    const navigate = useNavigate();
    const { darkMode } = useTheme();

    const menuItems = [
        { icon: Home, label: 'Home', id: 'home' },
        { icon: Star, label: 'Starred', id: 'starred' },
        { icon: Trash2, label: 'Trash', id: 'trash' },
        { icon: Settings, label: 'Settings', id: 'settings' }
    ];

    const handleMenuItemClick = (id) => {
        if (id === 'home') {
            navigateToPath(0);
            navigate('/');
        } else if (id === 'starred') {
            navigateToPath(0);
            navigate('/starred');
        } else if (id === 'trash') {
            navigateToPath(0);
            navigate('/trash');
        } else if (id === 'settings') {
            navigateToPath(0);
            navigate('/settings');
        }
    };

    const [storageUsage, setStorageUsage] = React.useState({ used: 0, total: 0, free: 0, percentage: 0 });
    const [isLoading, setIsLoading] = React.useState(true);

    const formatBytesToGB = (bytes) => {
        return (bytes / (1024 * 1024 * 1024)).toFixed(2);
    };

    React.useEffect(() => {
        const fetchStorage = async () => {
            try {
                setIsLoading(true);
                const result = await api.storageUsage();
                // Check if we got valid data
                if (result && result.usedBytes !== undefined) {
                    const used = parseFloat(formatBytesToGB(result.usedBytes));
                    const total = parseFloat(formatBytesToGB(result.totalBytes));
                    const free = parseFloat(formatBytesToGB(result.freeBytes));
                    const percentage = result.percentUsed;
                    setStorageUsage({ used, total, free, percentage });
                } else {
                    // If no valid data, set to zero values
                    setStorageUsage({ used: 0, total: 0, free: 0, percentage: 0 });
                }
            } catch (error) {
                console.error('Failed to fetch storage usage:', error);
                // Don't show fallback mock data, just show zero values
                setStorageUsage({ used: 0, total: 0, free: 0, percentage: 0 });
            } finally {
                setIsLoading(false);
            }
        };
        fetchStorage();
    }, []);

    return (
        <div className={`w-64 shadow-lg border-r flex flex-col h-full ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            {/* Logo Section */}
            <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                        <span className="text-lg font-bold text-white">ACE</span>
                    </div>
                    <div>
                        <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>ACE DB</h1>
                        <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>File Manager</p>
                    </div>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 p-4">
                <div className="space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentPath[0] === item.label;
                        return (
                            <button
                                key={item.id}
                                onClick={() => handleMenuItemClick(item.id)}
                                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition duration-200 ${isActive
                                    ? darkMode ? 'bg-primary-900 bg-opacity-50 text-primary-300 border border-primary-700' : 'bg-primary-50 text-primary-700 border border-primary-200'
                                    : darkMode ? 'text-gray-300 hover:bg-gray-700 hover:text-white' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Storage Usage */}
                <div className={`mt-8 p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h3 className={`text-sm font-medium mb-3 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Storage</h3>
                    {isLoading ? (
                        <div className="animate-pulse">
                            <div className="w-full bg-gray-200 rounded-full h-2"></div>
                            <div className="flex justify-between mt-2">
                                <div className="w-24 h-3 bg-gray-200 rounded"></div>
                                <div className="w-20 h-3 bg-gray-200 rounded"></div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Used</span>
                                <span className={darkMode ? 'text-gray-200' : 'text-gray-800'}>{storageUsage.used} GB</span>
                            </div>
                            <div className={`w-full rounded-full h-2 ${darkMode ? 'bg-gray-600' : 'bg-gray-200'}`}>
                                <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${storageUsage.percentage}%` }}></div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    <span>Used: {storageUsage.used} GB</span>
                                </div>
                                <div className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} text-right`}>
                                    <span>Free: {storageUsage.free} GB</span>
                                </div>
                                <div className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} col-span-2 mt-1 text-center`}>
                                    <span>Total: {storageUsage.total} GB</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </nav>

            {/* User Profile Section */}
            <div className={`p-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="flex items-center space-x-3 mb-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${getRandomColor(user?.name || 'Admin')}`}>
                        {getInitials(user?.name || 'Admin User')}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                            {user?.name || 'Admin User'}
                        </p>
                        <p className={`text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {user?.email || 'admin@acedb.com'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className={`w-full flex items-center space-x-3 px-4 py-2 transition duration-200 ${darkMode ? 'text-gray-300 hover:bg-red-900 hover:bg-opacity-30 hover:text-red-300' : 'text-gray-700 hover:bg-red-50 hover:text-red-700'} rounded-lg`}
                >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Sign Out</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
