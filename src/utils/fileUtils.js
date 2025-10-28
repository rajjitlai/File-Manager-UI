import { FILE_TYPES, FILE_EXTENSIONS, SIZE_UNITS } from './constants';
import { formatDate } from './helpers';

/**
 * Get file type from filename extension
 * @param {string} fileName - The filename
 * @returns {string} - The file type
 */
export const getFileTypeFromName = (fileName) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (!ext) return FILE_TYPES.FILE;

    for (const [type, extensions] of Object.entries(FILE_EXTENSIONS)) {
        if (extensions.includes(ext)) {
            return type;
        }
    }

    return FILE_TYPES.FILE;
};

/**
 * Format file size in bytes to human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const size = parseFloat((bytes / Math.pow(k, i)).toFixed(2));

    return `${size} ${SIZE_UNITS[i]}`;
};

/**
 * Generate a unique file ID
 * @returns {number} - Unique ID
 */
export const generateFileId = () => {
    return Date.now() + Math.floor(Math.random() * 1000);
};

/**
 * Create a file object from a File API file
 * @param {File} file - File from input
 * @param {Array} currentPath - Current folder path
 * @returns {Object} - File object for the app
 */
export const createFileObject = (file, currentPath) => {
    const fileType = getFileTypeFromName(file.name);

    return {
        id: generateFileId(),
        name: file.name,
        type: fileType,
        size: formatFileSize(file.size),
        modified: new Date().toISOString().split('T')[0],
        starred: false,
        path: [...currentPath],
        file: file,
        url: fileType === FILE_TYPES.IMAGE ? URL.createObjectURL(file) : null
    };
};

/**
 * Check if a file type can be previewed
 * @param {string} fileType - The file type
 * @returns {boolean} - Whether the file can be previewed
 */
export const canPreviewFile = (fileType) => {
    const previewableTypes = [
        FILE_TYPES.IMAGE,
        FILE_TYPES.VIDEO,
        FILE_TYPES.AUDIO,
        FILE_TYPES.PDF,
        FILE_TYPES.DOCUMENT,
        FILE_TYPES.CODE
    ];

    return previewableTypes.includes(fileType);
};

/**
 * Get file extension from filename
 * @param {string} fileName - The filename
 * @returns {string} - The file extension
 */
export const getFileExtension = (fileName) => {
    return fileName.split('.').pop()?.toLowerCase() || '';
};

/**
 * Check if file is an image
 * @param {string} fileType - The file type
 * @returns {boolean} - Whether the file is an image
 */
export const isImageFile = (fileType) => {
    return fileType === FILE_TYPES.IMAGE;
};

/**
 * Check if file is a video
 * @param {string} fileType - The file type
 * @returns {boolean} - Whether the file is a video
 */
export const isVideoFile = (fileType) => {
    return fileType === FILE_TYPES.VIDEO;
};

/**
 * Check if file is an audio file
 * @param {string} fileType - The file type
 * @returns {boolean} - Whether the file is an audio file
 */
export const isAudioFile = (fileType) => {
    return fileType === FILE_TYPES.AUDIO;
};

/**
 * Get file icon color based on type
 * @param {string} fileType - The file type
 * @returns {string} - CSS color class
 */
export const getFileIconColor = (fileType) => {
    const colorMap = {
        [FILE_TYPES.FOLDER]: 'text-blue-500',
        [FILE_TYPES.IMAGE]: 'text-green-500',
        [FILE_TYPES.VIDEO]: 'text-red-500',
        [FILE_TYPES.AUDIO]: 'text-purple-500',
        [FILE_TYPES.DOCUMENT]: 'text-blue-600',
        [FILE_TYPES.PDF]: 'text-red-600',
        [FILE_TYPES.PRESENTATION]: 'text-orange-500',
        [FILE_TYPES.ARCHIVE]: 'text-yellow-600',
        [FILE_TYPES.CODE]: 'text-gray-600',
        [FILE_TYPES.FILE]: 'text-gray-400'
    };

    return colorMap[fileType] || 'text-gray-400';
};

/**
 * Sort files by different criteria
 * @param {Array} files - Array of files
 * @param {string} sortBy - Sort criteria ('name', 'modified', 'size', 'type')
 * @param {string} sortOrder - Sort order ('asc', 'desc')
 * @returns {Array} - Sorted files
 */
export const sortFiles = (files, sortBy = 'name', sortOrder = 'asc') => {
    const sortedFiles = [...files].sort((a, b) => {
        // Always put folders first
        if (a.type === FILE_TYPES.FOLDER && b.type !== FILE_TYPES.FOLDER) return -1;
        if (b.type === FILE_TYPES.FOLDER && a.type !== FILE_TYPES.FOLDER) return 1;

        let comparison = 0;

        switch (sortBy) {
            case 'name':
                comparison = a.name.localeCompare(b.name, undefined, { numeric: true });
                break;
            case 'modified':
                comparison = new Date(a.modified) - new Date(b.modified);
                break;
            case 'size':
                if (!a.size && !b.size) comparison = 0;
                else if (!a.size) comparison = -1;
                else if (!b.size) comparison = 1;
                else {
                    const aSizeBytes = parseSizeToBytes(a.size);
                    const bSizeBytes = parseSizeToBytes(b.size);
                    comparison = aSizeBytes - bSizeBytes;
                }
                break;
            case 'type':
                comparison = a.type.localeCompare(b.type);
                break;
            default:
                comparison = 0;
        }

        return sortOrder === 'desc' ? -comparison : comparison;
    });

    return sortedFiles;
};

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date
 */
export { formatDate };

/**
 * Convert formatted size string back to bytes
 * @param {string} sizeString - Formatted size string (e.g., "1.5 MB")
 * @returns {number} - Size in bytes
 */
const parseSizeToBytes = (sizeString) => {
    const [size, unit] = sizeString.split(' ');
    const sizeNum = parseFloat(size);
    const unitIndex = SIZE_UNITS.indexOf(unit);

    if (unitIndex === -1) return 0;

    return sizeNum * Math.pow(1024, unitIndex);
};