import React from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useFiles } from '../contexts/FileContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';

// Components
import LoginForm from '../components/auth/LoginForm.jsx';
import Sidebar from '../components/common/Sidebar.jsx';
import Header from '../components/common/Header.jsx';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import FileGrid from '../components/files/FileGrid.jsx';
import FileList from '../components/files/FileList.jsx';
import UploadModal from '../components/modals/UploadModal.jsx';
import CreateModal from '../components/modals/CreateModal.jsx';
import CreateFileModal from '../components/modals/CreateFileModal.jsx';

// Utils
import { VIEW_MODES } from '../utils/constants';

const Dashboard = () => {
    const { isAuthenticated } = useAuth();
    const { viewMode, getCurrentFiles, currentPath, navigateToPath, navigateToFolder } = useFiles();
    const { theme } = useTheme();

    // Responsive sidebar state
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
    const openSidebar = () => setIsSidebarOpen(true);
    const closeSidebar = () => setIsSidebarOpen(false);

    // Modal states
    const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false);
    const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = React.useState(false);
    const [isCreateFileModalOpen, setIsCreateFileModalOpen] = React.useState(false);

    // Show login form if not authenticated
    if (!isAuthenticated) {
        return <LoginForm />;
    }

    const filteredFiles = getCurrentFiles();

    const handleFileClick = (file) => {
        if (file.is_folder) {
            // Navigate to folder using the new routing
            window.location.href = `/open?folder_name=${encodeURIComponent(file.title)}`;
        } else {
            // Navigate to file preview using the new routing
            window.location.href = `/view?filename=${encodeURIComponent(file.title)}`;
        }
    };

    return (
        <div className={`min-h-screen flex ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
            {/* Sidebar - Desktop */}
            <div className="hidden md:block">
                <Sidebar />
            </div>

            {/* Sidebar - Mobile Drawer */}
            {isSidebarOpen && (
                <div className="fixed inset-0 z-40 md:hidden" onClick={closeSidebar}>
                    <div className="absolute inset-0 bg-black bg-opacity-50" />
                    <div className={`absolute inset-y-0 left-0 w-64 shadow-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`} onClick={(e) => e.stopPropagation()}>
                        <Sidebar />
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <Header
                    onUpload={() => setIsUploadModalOpen(true)}
                    onCreateFolder={() => setIsCreateFolderModalOpen(true)}
                    onCreateFile={() => setIsCreateFileModalOpen(true)}
                    onToggleSidebar={openSidebar}
                />

                {/* Breadcrumb Navigation */}
                {currentPath.length > 0 && (
                    <div className={`border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                        <Breadcrumb 
                            path={currentPath} 
                            onNavigate={navigateToPath}
                            onRootClick={() => navigateToFolder(null)}
                        />
                    </div>
                )}

                {/* File Content Area */}
                <div className="flex-1 p-4 sm:p-6 overflow-auto">
                    {filteredFiles.length === 0 ? (
                        <div className="text-center py-12">
                            <div className={`w-24 h-24 mx-auto mb-4 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'} rounded-full flex items-center justify-center`}>
                                <span className="text-4xl text-gray-400">📁</span>
                            </div>
                            <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No files found</p>
                            <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                                Upload files or create folders to get started
                            </p>
                        </div>
                    ) : (
                        <>
                            {viewMode === VIEW_MODES.GRID ? (
                                <FileGrid files={filteredFiles} onFileClick={handleFileClick} />
                            ) : (
                                <FileList files={filteredFiles} onFileClick={handleFileClick} />
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Modals */}
            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
            />
            <CreateModal
                isOpen={isCreateFolderModalOpen}
                onClose={() => setIsCreateFolderModalOpen(false)}
            />
            <CreateFileModal
                isOpen={isCreateFileModalOpen}
                onClose={() => setIsCreateFileModalOpen(false)}
            />
        </div>
    );
};

export default Dashboard;