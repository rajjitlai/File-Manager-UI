import React from 'react';
import FileItem from './FileItem.jsx';

const FileList = ({ files, onFileClick }) => {
    return (
        <div className="space-y-1">
            {/* Header */}
            <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <div className="col-span-1"></div> {/* Checkbox */}
                <div className="col-span-5">Name</div>
                <div className="col-span-2">Modified</div>
                <div className="col-span-2">Size</div>
                <div className="col-span-1">Type</div>
                <div className="col-span-1"></div> {/* Actions */}
            </div>

            {/* File List */}
            <div className="space-y-1">
                {files.map((file) => (
                    <FileItem
                        key={file.id}
                        file={file}
                        onFileClick={onFileClick}
                    />
                ))}
            </div>
        </div>
    );
};

export default FileList;