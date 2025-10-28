// API implementation for ACE_DB file manager

// API base URL
const API_BASE_URL = process.env.REACT_APP_API_BASE || '/api';

// Helper function for making API requests
const apiRequest = async (endpoint, options = {}) => {
  try {
    // No authentication needed for ACE_DB
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }
    
    // For 204 No Content responses
    if (response.status === 204) {
      return { ok: true };
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Helper function to download a file
export const downloadFile = async (filePath, fileName) => {
  try {
    // Get authentication headers
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}/files/download/${encodeURIComponent(filePath)}`, { headers });
    
    if (!response.ok) {
      throw new Error(`Download failed: ${response.statusText}`);
    }
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download error:', error);
    throw error;
  }
};

// API methods
export const api = {
  // Authentication (simulated for ACE_DB)
  login: async (email, password) => {
    // For ACE_DB backend without authentication, we'll just return a success response
    // In a real implementation, this would make an actual API call
    return { access_token: 'dummy_token' };
  },
  
  // Get current user info (simulated for ACE_DB)
  me: async () => {
    // For ACE_DB backend without authentication, we'll return default user info
    // In a real implementation, this would make an actual API call
    return { id: 1, name: 'ACE_DB User', email: 'user@acedb.local' };
  },
  
  // Get items for a specific folder
  getItems: async (folderId = null, search = null, starred = null) => {
    // For ACE_DB backend, we use path parameter instead of folderId
    const path = folderId ? folderId : '';
    
    const result = await apiRequest(`/files/?path=${path}`);
    
    // Transform backend response to match frontend expectations
    return {
      data: result.map((item, index) => ({
        id: index, // ACE_DB doesn't provide IDs, using index as fallback
        name: item.name,
        type: item.is_dir ? 'folder' : getFileTypeFromName(item.name),
        size: item.size || 0,
        starred: false, // ACE_DB doesn't have starring feature yet
        created: new Date(item.modified * 1000).toISOString(), // Using modified as created
        modified: new Date(item.modified * 1000).toISOString(),
        description: ''
      }))
    };
  },

  // Create a new item (file or folder)
  createItem: async (item, folderId = null) => {
    const path = folderId ? folderId : '';
    
    if (item.type === 'folder') {
      // Create folder using ACE_DB endpoint
      await apiRequest(`/files/create-folder?folder_name=${encodeURIComponent(item.name)}&path=${encodeURIComponent(path)}`, {
        method: 'POST'
      });
      
      return {
        data: {
          id: Date.now(), // Generate a temporary ID
          name: item.name,
          type: 'folder',
          size: 0,
          starred: false,
          created: new Date().toISOString(),
          modified: new Date().toISOString(),
          description: ''
        }
      };
    } else if (item.file) {
      // Upload file using ACE_DB endpoint
      const formData = new FormData();
      formData.append('file', item.file);
      
      const result = await apiRequest(`/files/upload?path=${encodeURIComponent(path)}`, {
        method: 'POST',
        body: formData
      });
      
      return {
        data: {
          id: Date.now(), // Generate a temporary ID
          name: result.filename,
          type: getFileTypeFromName(result.filename),
          size: result.size || 0,
          starred: false,
          created: new Date().toISOString(),
          modified: new Date().toISOString(),
          description: ''
        }
      };
    } else {
      // Create empty file using ACE_DB endpoint
      await apiRequest(`/files/create-file?file_name=${encodeURIComponent(item.name)}&path=${encodeURIComponent(path)}`, {
        method: 'POST'
      });
      
      return {
        data: {
          id: Date.now(), // Generate a temporary ID
          name: item.name,
          type: getFileTypeFromName(item.name),
          size: 0,
          starred: false,
          created: new Date().toISOString(),
          modified: new Date().toISOString(),
          description: ''
        }
      };
    }
  },

  // Delete an item
  deleteItem: async (itemId, itemPath) => {
    // For ACE_DB, we need the actual file path, not an ID
    await apiRequest(`/files/${encodeURIComponent(itemPath)}`, {
      method: 'DELETE'
    });
    return { data: { id: itemId, deleted: true } };
  },

  // Update an item (rename in ACE_DB)
  updateItem: async (itemId, updatedData, itemPath) => {
    // For ACE_DB, renaming is the only update operation supported
    await apiRequest(`/files/rename/${encodeURIComponent(itemPath)}?new_name=${encodeURIComponent(updatedData.name)}`, {
      method: 'PUT'
    });
    
    return {
      data: {
        id: itemId,
        name: updatedData.name,
        type: updatedData.type || 'file',
        size: updatedData.size || 0,
        starred: false,
        created: updatedData.created || new Date().toISOString(),
        modified: new Date().toISOString(),
        description: ''
      }
    };
  },

  // Toggle star status (simulated for ACE_DB)
  toggleStar: async (itemId) => {
    // ACE_DB doesn't support starring
    // Return a response indicating the operation is not supported
    throw new Error('Starring is not supported in ACE_DB');
  },

  // Move item to another folder (simulated for ACE_DB)
  moveItem: async (itemId, parentId) => {
    // ACE DB doesn't support moving items
    // Return a response indicating the operation is not supported
    throw new Error('Moving items is not supported in ACE_DB');
  },

  // Bulk delete items (simulated for ACE_DB)
  bulkDelete: async (itemIds) => {
    // ACE DB doesn't have a bulk delete endpoint
    // Return a response indicating the operation is not supported
    throw new Error('Bulk delete is not supported in ACE_DB');
  },

  // Get storage usage
    getStorageUsage: async () => {
        const result = await apiRequest('/files/storage');
        // Transform the ACE_DB response to match the format expected by Sidebar.jsx
        if (result && 'used' in result && 'total' in result && 'free' in result) {
            return {
                usedBytes: result.used,
                totalBytes: result.total,
                freeBytes: result.free,
                percentUsed: Math.round(result.percentage_used)
            };
        }
        return result;
    },

  // Get storage breakdown (simulated for ACE_DB)
  getStorageBreakdown: async (by = 'type') => {
    // ACE_DB doesn't have a storage breakdown endpoint
    // Return empty data structure instead of mock data
    return {
      byType: { 
        image: 0, 
        video: 0, 
        document: 0, 
        audio: 0, 
        archive: 0 
      }, 
      unknown: 0 
    };
  }
};

// Helper function to determine file type from file name
function getFileTypeFromName(fileName) {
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
}