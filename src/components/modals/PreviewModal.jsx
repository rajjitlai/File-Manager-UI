import React from 'react';
import {
    FiStar as Star,
    FiDownload as Download,
    FiShare2 as Share2,
    FiEdit3 as Edit3,
    FiFileText as FileText,
    FiVideo as Video,
    FiMusic as Music,
    FiCode as Code,
    FiFile as File,
    FiFolder as Folder
} from 'react-icons/fi';
import { useFiles } from '../../contexts/FileContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import { FILE_TYPES } from '../../utils/constants';
import { getFileIconColor, formatDate, getFileTypeFromName, formatFileSize } from '../../utils/fileUtils';
import { fileUrl } from '../../utils/api';
import { downloadFile } from '../../api';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';

const PreviewModal = ({ file, isOpen, onClose }) => {
    const { toggleFileStar } = useFiles();
    const { theme } = useTheme();

    if (!file) return null;

    // Determine file type from mime_type or filename
    const fileType = file.mime_type ? 
        (file.mime_type.startsWith('image/') ? FILE_TYPES.IMAGE :
         file.mime_type.startsWith('video/') ? FILE_TYPES.VIDEO :
         file.mime_type.startsWith('audio/') ? FILE_TYPES.AUDIO :
         file.mime_type.includes('pdf') ? FILE_TYPES.PDF :
         file.mime_type.includes('text/') ? FILE_TYPES.CODE :
         FILE_TYPES.FILE) :
        getFileTypeFromName(file.title);

    const getFileIcon = (type, size = 'w-6 h-6') => {
        const iconClass = `${size} ${getFileIconColor(type)}`;

        switch (type) {
            case FILE_TYPES.FOLDER:
                return <Folder className={iconClass} />;
            case FILE_TYPES.VIDEO:
                return <Video className={iconClass} />;
            case FILE_TYPES.AUDIO:
                return <Music className={iconClass} />;
            case FILE_TYPES.DOCUMENT:
            case FILE_TYPES.PDF:
            case FILE_TYPES.PRESENTATION:
                return <FileText className={iconClass} />;
            case FILE_TYPES.CODE:
                return <Code className={iconClass} />;
            default:
                return <File className={iconClass} />;
        }
    };

    const renderPreview = () => {
        // Handle folders
        if (file.is_folder) {
            return (
                <div className="text-center p-6">
                    <div className={`rounded-lg p-12 max-w-md mx-auto ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                        <Folder className="w-24 h-24 text-blue-500 mx-auto mb-4" />
                        <p className={`text-lg font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Folder</p>
                        <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{file.title}</p>
                        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                            Click to open folder contents
                        </p>
                    </div>
                </div>
            );
        }

        switch (fileType) {
            case FILE_TYPES.IMAGE:
                return (
                    <div className="text-center p-6">
                        <img
                            src={file.path ? fileUrl(file.path) : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZjNmNGY2Ii8+CjxjaXJjbGUgY3g9IjMwMCIgY3k9IjgwIiByPSIzMCIgZmlsbD0iI2ZmZGIwMCIvPgo8cGF0aCBkPSJNNDAgMjQwTDEwMCAxNjBMMjAwIDIwMEwzMDAgMTQwTDQwMCAyMDBWMzAwSDBWMjQwWiIgZmlsbD0iIzM0ZDM5OSIvPgo8cGF0aCBkPSJNNDAgMjQwTDEwMCAxNjBMMjAwIDIwMEwzMDAgMTQwTDQwMCAyMDBWMjYwSDBWMjQwWiIgZmlsbD0iIzEwYjk4MSIvPgo8L3N2Zz4='}
                            alt={file.title}
                            className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
                        />
                    </div>
                );

            case FILE_TYPES.VIDEO:
                return (
                    <div className="text-center p-6">
                        <div className={`rounded-lg p-12 max-w-md mx-auto ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <Video className="w-24 h-24 text-red-500 mx-auto mb-4" />
                            <p className={`text-lg font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Video File</p>
                            <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{file.title}</p>
                            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                                In a real implementation, this would show a video player
                            </p>
                        </div>
                    </div>
                );

            case FILE_TYPES.AUDIO:
                return (
                    <div className="text-center p-6">
                        <div className={`rounded-lg p-12 max-w-md mx-auto ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <Music className="w-24 h-24 text-purple-500 mx-auto mb-4" />
                            <p className={`text-lg font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>Audio File</p>
                            <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{file.title}</p>
                            <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                                In a real implementation, this would show an audio player
                            </p>
                        </div>
                    </div>
                );

            case FILE_TYPES.DOCUMENT:
            case FILE_TYPES.PDF:
                return (
                    <div className="p-6">
                        <div className={`rounded-lg p-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
                            <div className="text-center mb-6">
                                <FileText className="w-16 h-16 text-orange-500 mx-auto mb-4" />
                                <p className={`text-lg font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{file.title}</p>
                            </div>
                            <div className={`p-6 rounded border max-h-96 overflow-y-auto ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                                <p className={`leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                    {file.content || "This is a preview of the document content. In a real implementation, you would load and display the actual document content here. This could include PDF rendering, Word document conversion, or other document processing capabilities."}
                                </p>
                            </div>
                        </div>
                    </div>
                );

            case FILE_TYPES.CODE:
                return (
                    <div className="p-6">
                        <div className="bg-gray-900 rounded-lg p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-2">
                                    <Code className="w-5 h-5 text-green-400" />
                                    <span className="text-green-400 font-medium">{file.title}</span>
                                </div>
                            </div>
                            <div className="bg-gray-800 p-4 rounded font-mono text-sm overflow-x-auto">
                                <pre className="text-gray-300">
                                    {file.content || `// ${file.title}
console.log("Hello, ACE DB!");

// This is a code preview
function exampleFunction() {
    return "Code preview in ACE DB File Manager";
}`}
                                </pre>
                            </div>
                        </div>
                    </div>
                );

            default:
                return (
                    <div className="text-center p-6">
                        <div className={`rounded-lg p-12 max-w-md mx-auto ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            {getFileIcon(fileType, 'w-24 h-24')}
                            <p className={`text-lg font-medium mt-4 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>File Preview Not Available</p>
                            <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{file.title}</p>
                            <Button variant="primary" className="mt-4">
                                Download File
                            </Button>
                        </div>
                    </div>
                );
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
            {/* Header */}
            <div className={`flex items-center justify-between p-6 border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                <div className="flex items-center space-x-3">
                    {getFileIcon(fileType)}
                    <div>
                        <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{file.title}</h2>
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            {file.size_bytes && `${formatFileSize(file.size_bytes)} • `}
                            {formatDate(file.updated_at)} • {fileType.toUpperCase()}
                        </p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleFileStar(file.id)}
                        className="p-2"
                    >
                        <Star className={`w-5 h-5 ${file.starred
                            ? 'text-yellow-500 fill-current'
                            : theme === 'dark' ? 'text-gray-400 hover:text-yellow-400' : 'text-gray-400 hover:text-yellow-500'
                        }`} />
                    </Button>

                    <Button variant="ghost" size="sm" className="p-2">
                        <Share2 className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                    </Button>

                    <Button 
                        variant="ghost" 
                        size="sm" 
                        className="p-2"
                        onClick={() => downloadFile(file.path, file.title)}
                    >
                        <Download className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
                    </Button>
                </div>
            </div>

            {/* Preview Content */}
            <div className="max-h-[60vh] overflow-y-auto">
                {renderPreview()}
            </div>

            {/* Footer Actions */}
            <div className={`flex items-center justify-between p-6 border-t ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm">
                        <Edit3 className="w-4 h-4 mr-2" />
                        Rename
                    </Button>
                    <Button variant="outline" size="sm">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                    </Button>
                </div>

                <Button 
                    variant="primary"
                    onClick={() => downloadFile(file.path, file.title)}
                >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                </Button>
            </div>
        </Modal>
    );
};

export default PreviewModal;