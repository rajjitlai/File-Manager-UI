// File type mappings
export const FILE_TYPES = {
    IMAGE: 'image',
    VIDEO: 'video',
    AUDIO: 'audio',
    DOCUMENT: 'document',
    PDF: 'pdf',
    PRESENTATION: 'presentation',
    ARCHIVE: 'archive',
    CODE: 'code',
    FOLDER: 'folder',
    FILE: 'file'
};

// File extension mappings
export const FILE_EXTENSIONS = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'],
    video: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', '3gp'],
    audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'],
    document: ['doc', 'docx', 'txt', 'rtf', 'odt'],
    pdf: ['pdf'],
    presentation: ['ppt', 'pptx', 'odp'],
    archive: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2'],
    code: ['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'scss', 'sass', 'py', 'java', 'cpp', 'c', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'dart', 'vue', 'json', 'xml', 'yaml', 'yml', 'md', 'sql']
};

// Dummy data removed; frontend now relies solely on backend API
export const DUMMY_FILES = [];

// View modes
export const VIEW_MODES = {
    GRID: 'grid',
    LIST: 'list'
};

// File size units
export const SIZE_UNITS = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

// Maximum file size (no limit for unlimited uploads)
export const MAX_FILE_SIZE = Infinity;