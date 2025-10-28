// API base URL
const BASE_URL = process.env.REACT_APP_API_BASE || '/api';

export const api = {
    async getItems(params = {}) {
        console.log('getItems called with params:', params);
        // For ACE_DB, we use path parameter instead of the old params structure
        const path = params.folder || '';
        const queryString = path ? `?path=${encodeURIComponent(path)}` : '';
        const url = `${BASE_URL}/files/${queryString}`;
        console.log('Full URL:', url);
        
        try {
            const res = await fetch(url, { 
                headers: api.authHeaders()
            });
            
            if (!res.ok) {
                console.error('getItems failed:', res.status, res.statusText);
                throw new Error(`Failed to fetch items: ${res.status} ${res.statusText}`);
            }
            
            const items = await res.json();
            console.log('getItems response:', items);
            
            // Transform ACE_DB response to match frontend expectations
            return items.map((item, index) => ({
                id: index, // ACE_DB doesn't provide IDs, using index as fallback
                title: item.name,
                filename: item.is_dir ? undefined : item.name,
                is_folder: item.is_dir,
                size_bytes: item.size || 0,
                starred: false, // ACE_DB doesn't have starring feature yet
                created_at: new Date(item.modified * 1000).toISOString(), // Using modified as created
                updated_at: new Date(item.modified * 1000).toISOString(),
                description: '',
                path: item.path
            }));
        } catch (error) {
            console.error('getItems error:', error);
            throw error;
        }
    },

    async createItem({ title, description = '', parentId = null, file = null, content = null, type = 'file' }) {
        const path = parentId || '';
        
        try {
            if (type === 'folder') {
                // Create folder using ACE_DB endpoint
                const url = `${BASE_URL}/files/create-folder?folder_name=${encodeURIComponent(title)}&path=${encodeURIComponent(path)}`;
                const res = await fetch(url, { 
                    method: 'POST',
                    headers: api.authHeaders(true)
                });
                
                if (!res.ok) {
                    console.error('createFolder failed:', res.status, res.statusText);
                    throw new Error(`Failed to create folder: ${res.status} ${res.statusText}`);
                }
                
                const item = await res.json();
                console.log('createFolder response:', item);
                
                return {
                    id: Date.now(), // Generate a temporary ID
                    title: title,
                    is_folder: true,
                    size_bytes: 0,
                    starred: false,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    description: ''
                };
            } else if (file) {
                // Upload file using ACE_DB endpoint
                const formData = new FormData();
                formData.append('file', file);
                
                const url = `${BASE_URL}/files/upload?path=${encodeURIComponent(path)}`;
                const res = await fetch(url, { 
                    method: 'POST',
                    body: formData,
                    headers: api.authHeaders(true)
                });
                
                if (!res.ok) {
                    console.error('uploadFile failed:', res.status, res.statusText);
                    throw new Error(`Failed to upload file: ${res.status} ${res.statusText}`);
                }
                
                const item = await res.json();
                console.log('uploadFile response:', item);
                
                return {
                    id: Date.now(), // Generate a temporary ID
                    title: item.filename,
                    filename: item.filename,
                    is_folder: false,
                    size_bytes: item.size || 0,
                    starred: false,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    description: ''
                };
            } else {
                // Create empty file using ACE_DB endpoint
                const url = `${BASE_URL}/files/create-file?file_name=${encodeURIComponent(title)}&path=${encodeURIComponent(path)}`;
                const res = await fetch(url, { 
                    method: 'POST',
                    headers: api.authHeaders(true)
                });
                
                if (!res.ok) {
                    console.error('createFile failed:', res.status, res.statusText);
                    throw new Error(`Failed to create file: ${res.status} ${res.statusText}`);
                }
                
                const item = await res.json();
                console.log('createFile response:', item);
                
                return {
                    id: Date.now(), // Generate a temporary ID
                    title: title,
                    filename: title,
                    is_folder: false,
                    size_bytes: item.size || 0,
                    starred: false,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    description: ''
                };
            }
        } catch (error) {
            console.error('createItem error:', error);
            throw error;
        }
    },

    async updateItem(id, payload) {
        // For ACE_DB, renaming is the only update operation supported
        // We need the file path to rename it
        const filePath = payload.path || '';
        const url = `${BASE_URL}/files/rename/${encodeURIComponent(filePath)}?new_name=${encodeURIComponent(payload.title)}`;
        
        try {
            const res = await fetch(url, {
                method: 'PUT',
                headers: api.authHeaders()
            });
            if (!res.ok) throw new Error(`Failed to rename item: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('updateItem error:', error);
            throw error;
        }
    },

    async deleteItem(id, { permanent = false } = {}) {
        // For ACE_DB, we need the actual file path, not an ID
        const filePath = id || '';
        const url = `${BASE_URL}/files/${encodeURIComponent(filePath)}`;
        
        try {
            const res = await fetch(url, { 
                method: 'DELETE',
                headers: api.authHeaders()
            });
            if (!res.ok) throw new Error(`Failed to delete item: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('deleteItem error:', error);
            throw error;
        }
    },

    async toggleStar(id, starred) {
        // ACE_DB doesn't support starring
        // Throw an error indicating the operation is not supported
        throw new Error('Starring is not supported in ACE_DB');
    },

    async restoreItem(id) {
        // ACE_DB doesn't have a trash system
        // Throw an error indicating the operation is not supported
        throw new Error('Restore is not supported in ACE_DB');
    },

    async storageUsage() {
        try {
            const res = await fetch(`${BASE_URL}/files/storage`, { 
                headers: api.authHeaders()
            });
            if (!res.ok) throw new Error(`Failed to fetch storage usage: ${res.status} ${res.statusText}`);
            const result = await res.json();
            
            // Transform the ACE_DB response to match the format expected by Sidebar.jsx
            return {
                usedBytes: result.used,
                totalBytes: result.total,
                freeBytes: result.free,
                percentUsed: Math.round(result.percentage_used)
            };
        } catch (error) {
            console.error('storageUsage error:', error);
            throw error;
        }
    },

    async getFileContent(id) {
        // For ACE_DB, we need the file path
        const filePath = id || '';
        const url = `${BASE_URL}/files/content/${encodeURIComponent(filePath)}`;
        
        try {
            const res = await fetch(url, { 
                headers: api.authHeaders()
            });
            if (!res.ok) throw new Error(`Failed to fetch file content: ${res.status} ${res.statusText}`);
            const result = await res.json();
            return {
                id: id,
                content: result.content
            };
        } catch (error) {
            console.error('getFileContent error:', error);
            throw error;
        }
    },

    async updateFileContent(id, content) {
        // For ACE_DB, we need the file path
        const filePath = id || '';
        const url = `${BASE_URL}/files/edit/${encodeURIComponent(filePath)}`;
        
        try {
            const form = new FormData();
            form.append('content', content);
            const res = await fetch(url, {
                method: 'PUT',
                body: `content=${encodeURIComponent(content)}`,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...api.authHeaders() }
            });
            if (!res.ok) throw new Error(`Failed to update file content: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('updateFileContent error:', error);
            throw error;
        }
    },

    async getItemPath(id) {
        // ACE_DB doesn't have a specific endpoint for this
        // Return an empty path structure
        return { path: [] };
    },
    
    async login(email, password) {
        // For ACE_DB backend without authentication, we'll just return a success response
        // In a real implementation, this would make an actual API call
        console.log('Simulating login for ACE_DB');
        const data = { access_token: 'dummy_token' };
        localStorage.setItem('token', data.access_token);
        return data;
    },

    async me() {
        // For ACE_DB backend without authentication, we'll return default user info
        // In a real implementation, this would make an actual API call
        return { id: 1, name: 'ACE_DB User', email: 'user@acedb.local' };
    },

    authHeaders(isForm = false) {
        const token = localStorage.getItem('token');
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        console.log('Auth headers:', headers);
        // For multipart, do not set Content-Type; browser sets it
        return headers;
    }
};

export const fileUrl = (filepath) => `${BASE_URL}/files/download/${encodeURIComponent(filepath)}`;