// Mock API implementation for File Manager Template

// Helper function to determine file type from file name
const getFileTypeFromName = (fileName) => {
  if (!fileName) return 'file';
  
  const ext = fileName.split('.').pop().toLowerCase();
  switch (ext) {
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'bmp':
    case 'webp':
      return 'image';
    case 'mp4':
    case 'avi':
    case 'mov':
    case 'wmv':
      return 'video';
    case 'mp3':
    case 'wav':
    case 'ogg':
      return 'audio';
    case 'pdf':
      return 'pdf';
    case 'doc':
    case 'docx':
      return 'document';
    case 'ppt':
    case 'pptx':
      return 'presentation';
    case 'xls':
    case 'xlsx':
      return 'spreadsheet';
    case 'zip':
    case 'rar':
    case '7z':
    case 'tar':
    case 'gz':
      return 'archive';
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
    case 'py':
    case 'java':
    case 'cpp':
    case 'cs':
    case 'php':
    case 'rb':
    case 'go':
      return 'code';
    case 'txt':
    case 'md':
      return 'text';
    default:
      return 'file';
  }
};

// Initial mock data
let mockFiles = [
    {
        id: '1',
        title: 'Documents',
        is_folder: true,
        size_bytes: 0,
        starred: false,
        created_at: '2023-01-15T10:00:00Z',
        updated_at: '2023-01-15T10:00:00Z',
        path: 'Documents',
        mime_type: 'directory'
    },
    {
        id: '2',
        title: 'Images',
        is_folder: true,
        size_bytes: 0,
        starred: true,
        created_at: '2023-02-20T14:30:00Z',
        updated_at: '2023-02-20T14:30:00Z',
        path: 'Images',
        mime_type: 'directory'
    },
    {
        id: '3',
        title: 'project-proposal.pdf',
        is_folder: false,
        size_bytes: 2500000,
        starred: false,
        created_at: '2023-03-05T09:15:00Z',
        updated_at: '2023-03-05T09:15:00Z',
        path: 'project-proposal.pdf',
        mime_type: 'application/pdf'
    },
    {
        id: '4',
        title: 'budget.xlsx',
        is_folder: false,
        size_bytes: 45000,
        starred: false,
        created_at: '2023-03-10T16:45:00Z',
        updated_at: '2023-03-12T11:20:00Z',
        path: 'budget.xlsx',
        mime_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    },
    {
        id: '5',
        title: 'vacation.jpg',
        is_folder: false,
        size_bytes: 1200000,
        starred: true,
        created_at: '2023-01-25T18:00:00Z',
        updated_at: '2023-01-25T18:00:00Z',
        path: 'Images/vacation.jpg',
        mime_type: 'image/jpeg'
    },
    {
        id: '6',
        title: 'notes.txt',
        is_folder: false,
        size_bytes: 500,
        starred: false,
        created_at: '2023-04-01T12:00:00Z',
        updated_at: '2023-04-01T12:00:00Z',
        path: 'Documents/notes.txt',
        mime_type: 'text/plain',
        content: 'This is a mock text file content for the template.'
    }
];

// In-memory storage simulation
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
    async getItems(path = '') {
        console.log('Mock getItems for path:', path);
        await delay();
        
        if (!path) {
            // Root items (those with no parent folder in path, or simple simulation)
            return mockFiles.filter(f => !f.path.includes('/') || (f.path.split('/').length === 1));
        }
        
        // Items within a specific path
        return mockFiles.filter(f => {
            const parts = f.path.split('/');
            if (parts.length < 2) return false;
            const parentPath = parts.slice(0, -1).join('/');
            return parentPath === path;
        });
    },

    async createItem({ title, description = '', parentId = null, file = null, content = null, type = 'file' }) {
        await delay();
        const path = parentId ? `${parentId}/${title}` : title;
        
        const newItem = {
            id: Date.now().toString(),
            title,
            is_folder: type === 'folder',
            size_bytes: file ? file.size : (content ? content.length : 0),
            starred: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            description,
            path,
            mime_type: type === 'folder' ? 'directory' : (file ? file.type : 'text/plain'),
            content: content || ''
        };
        
        mockFiles.push(newItem);
        return newItem;
    },

    async updateItem(id, payload) {
        await delay();
        const index = mockFiles.findIndex(f => f.id === id);
        if (index !== -1) {
            mockFiles[index] = { ...mockFiles[index], ...payload, updated_at: new Date().toISOString() };
            return mockFiles[index];
        }
        throw new Error('Item not found');
    },

    async deleteItem(id) {
        await delay();
        // Handle deletion by ID or path
        const initialLength = mockFiles.length;
        mockFiles = mockFiles.filter(f => f.id !== id && f.path !== id);
        
        if (mockFiles.length === initialLength) {
             throw new Error('Item not found');
        }
        return { success: true };
    },

    async toggleStar(id) {
        await delay();
        const index = mockFiles.findIndex(f => f.id === id);
        if (index !== -1) {
            mockFiles[index].starred = !mockFiles[index].starred;
            return mockFiles[index];
        }
        throw new Error('Item not found');
    },

    async storageUsage() {
        await delay();
        const used = mockFiles.reduce((acc, f) => acc + f.size_bytes, 0);
        const total = 10 * 1024 * 1024 * 1024; // 10GB
        return {
            usedBytes: used,
            totalBytes: total,
            freeBytes: total - used,
            percentUsed: Math.round((used / total) * 100)
        };
    },

    async getFileContent(id) {
        await delay();
        const file = mockFiles.find(f => f.id === id || f.path === id);
        if (file) {
            return {
                id: file.id,
                content: file.content || 'No content available for this mockup file.'
            };
        }
        throw new Error('File not found');
    },

    async updateFileContent(id, content) {
        await delay();
        const index = mockFiles.findIndex(f => f.id === id || f.path === id);
        if (index !== -1) {
            mockFiles[index].content = content;
            mockFiles[index].size_bytes = content.length;
            mockFiles[index].updated_at = new Date().toISOString();
            return mockFiles[index];
        }
        throw new Error('File not found');
    },

    async getItemPath(id) {
        return { path: [] };
    },

    authHeaders() {
        return {};
    },

    async downloadFile(filePath, fileName) {
        console.log(`Mocking download: ${fileName} from ${filePath}`);
        alert(`Downloading ${fileName} (Mocked)`);
    }
};

export const fileUrl = (filepath) => '#'; // No real URLs in template mode
export { getFileTypeFromName };
