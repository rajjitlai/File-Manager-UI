import React from 'react';
import {
    FiFileText as FileText,
    FiVideo as Video,
    FiMusic as Music,
    FiCode as Code,
    FiFile as File,
    FiZoomIn as ZoomIn,
    FiPlay as Play,
    FiFolder as Folder
} from 'react-icons/fi';
import { FILE_TYPES } from '../../utils/constants';
import { getFileIconColor, getFileTypeFromName, formatFileSize } from '../../utils/fileUtils';
import { fileUrl } from '../../utils/api';

const FilePreview = ({ file, className = '' }) => {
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

    const getFileIcon = (type, size = 'w-16 h-16') => {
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

    const renderImagePreview = () => (
        <div className="relative group">
            <img
                src={file.filename ? fileUrl(file.filename) : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZjNmNGY2Ii8+CjxjaXJjbGUgY3g9IjMwMCIgY3k9IjgwIiByPSIzMCIgZmlsbD0iI2ZmZGIwMCIvPgo8cGF0aCBkPSJNNDAgMjQwTDEwMCAxNjBMMjAwIDIwMEwzMDAgMTQwTDQwMCAyMDBWMzAwSDBWMjQwWiIgZmlsbD0iIzM0ZDM5OSIvPgo8cGF0aCBkPSJNNDAgMjQwTDEwMCAxNjBMMjAwIDIwMEwzMDAgMTQwTDQwMCAyMDBWMjYwSDBWMjQwWiIgZmlsbD0iIzEwYjk4MSIvPgo8L3N2Zz4='}
                alt={file.title}
                className="w-full h-full object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            </div>
        </div>
    );

    const renderVideoPreview = () => (
        <div className="relative bg-gray-900 rounded-lg aspect-video flex items-center justify-center group cursor-pointer">
            <div className="text-center">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mb-2 mx-auto group-hover:bg-opacity-30 transition-all duration-200">
                    <Play className="w-8 h-8 text-white ml-1" />
                </div>
                <p className="text-white text-sm font-medium">{file.title}</p>
                <p className="text-gray-300 text-xs mt-1">{file.size_bytes ? formatFileSize(file.size_bytes) : 'Unknown size'}</p>
            </div>
            <div className="absolute top-2 left-2">
                <Video className="w-5 h-5 text-white" />
            </div>
        </div>
    );

    const renderAudioPreview = () => (
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg aspect-video flex items-center justify-center">
            <div className="text-center text-white">
                <Music className="w-16 h-16 mx-auto mb-3" />
                <p className="font-medium text-sm truncate px-4">{file.title}</p>
                <p className="text-xs opacity-80 mt-1">{file.size_bytes ? formatFileSize(file.size_bytes) : 'Unknown size'}</p>
            </div>
        </div>
    );

    const renderDocumentPreview = () => (
        <div className="bg-white border-2 border-gray-200 rounded-lg aspect-[3/4] flex flex-col p-4 shadow-sm">
            <div className="flex items-center space-x-2 mb-3">
                {getFileIcon(fileType, 'w-5 h-5')}
                <span className="text-xs font-medium text-gray-600 uppercase">{fileType}</span>
            </div>

            <div className="flex-1 space-y-2">
                {/* Simulated document lines */}
                <div className="h-2 bg-gray-300 rounded"></div>
                <div className="h-2 bg-gray-300 rounded w-4/5"></div>
                <div className="h-2 bg-gray-300 rounded w-3/4"></div>
                <div className="h-2 bg-gray-200 rounded w-1/2"></div>
                <div className="h-2 bg-gray-200 rounded w-2/3"></div>
                <div className="h-2 bg-gray-200 rounded w-3/5"></div>
            </div>

            <div className="text-xs text-gray-500 mt-2 truncate">{file.title}</div>
        </div>
    );

    const renderCodePreview = () => (
        <div className="bg-gray-900 rounded-lg aspect-[4/3] p-4 font-mono text-xs overflow-hidden">
            <div className="flex items-center space-x-2 mb-3">
                <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-gray-400 text-xs">{file.title}</span>
            </div>

            <div className="text-gray-300 space-y-1">
                <div className="text-purple-400">{`// ${file.title}`}</div>
                <div><span className="text-blue-400">import</span> <span className="text-green-400">React</span> <span className="text-blue-400">from</span> <span className="text-yellow-300">'react'</span>;</div>
                <div></div>
                <div><span className="text-purple-400">const</span> <span className="text-blue-300">Component</span> = () =&gt; &#123;</div>
                <div className="ml-4"><span className="text-purple-400">return</span> (</div>
                <div className="ml-8">&lt;<span className="text-red-400">div</span>&gt;Hello World&lt;/<span className="text-red-400">div</span>&gt;</div>
                <div className="ml-4">);</div>
                <div>&#125;;</div>
            </div>
        </div>
    );

    const renderDefaultPreview = () => (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg aspect-square flex items-center justify-center">
            <div className="text-center">
                {getFileIcon(fileType, 'w-12 h-12')}
                <p className="text-xs text-gray-600 mt-2 font-medium truncate px-2">
                    {file.title}
                </p>
                <p className="text-xs text-gray-400 mt-1">{file.size_bytes ? formatFileSize(file.size_bytes) : 'Unknown size'}</p>
            </div>
        </div>
    );

    const renderPreview = () => {
        // Handle folders
        if (file.is_folder) {
            return (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg aspect-square flex items-center justify-center">
                    <div className="text-center">
                        <Folder className="w-12 h-12 text-blue-500" />
                        <p className="text-xs text-blue-600 mt-2 font-medium truncate px-2">
                            {file.title}
                        </p>
                        <p className="text-xs text-blue-400 mt-1">Folder</p>
                    </div>
                </div>
            );
        }

        switch (fileType) {
            case FILE_TYPES.IMAGE:
                return file.filename ? renderImagePreview() : renderDefaultPreview();
            case FILE_TYPES.VIDEO:
                return renderVideoPreview();
            case FILE_TYPES.AUDIO:
                return renderAudioPreview();
            case FILE_TYPES.DOCUMENT:
            case FILE_TYPES.PDF:
            case FILE_TYPES.PRESENTATION:
                return renderDocumentPreview();
            case FILE_TYPES.CODE:
                return renderCodePreview();
            default:
                return renderDefaultPreview();
        }
    };

    return (
        <div className={`file-preview ${className}`}>
            {renderPreview()}
        </div>
    );
};

export default FilePreview;