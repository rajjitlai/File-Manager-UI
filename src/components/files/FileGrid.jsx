import React from 'react';
import FileItem from './FileItem.jsx';

const FileGrid = ({ files, onFileClick }) => {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4">
            {files.map((file) => (
                <FileItem
                    key={file.id}
                    file={file}
                    onFileClick={onFileClick}
                />
            ))}
        </div>
    );
};

export default FileGrid;