# ACE_DB Frontend

A modern, responsive file manager frontend built with React and Tailwind CSS that connects to the ACE_DB backend. Features a clean interface similar to Google Drive and OneDrive with full file management capabilities.

## 🚀 Features

### Backend Integration

- Connects to ACE_DB FastAPI backend
- File operations through RESTful API endpoints
- Real-time storage usage statistics
- Direct file download and preview capabilities

### Authentication

- Demo login system with admin credentials
- Session management with React Context

### File Management

- **Upload**: Support for all file formats with drag & drop
- **Create Folders**: Organize files in hierarchical structures
- **Delete**: Single and bulk file deletion
- **Rename**: In-place file and folder renaming
- **Star/Favorite**: Mark important files
- **Search**: Real-time file and folder search

### File Preview

- **Images**: Direct image preview with zoom
- **Documents**: PDF and document content display
- **Videos**: Video file handling and preview placeholders
- **Audio**: Audio file support with player placeholders

## 🛠️ Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm start
   ```

The frontend will be available at http://localhost:3000 and will automatically proxy API requests to the backend at http://localhost:8000.

## 🧪 Development

### Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/       # React context providers
├── hooks/          # Custom React hooks
├── pages/          # Page components
├── utils/          # Utility functions
└── api.js         # API integration layer
```

### Environment Variables

Create a `.env` file in the frontend directory:

```
REACT_APP_API_BASE=http://localhost:8000
```

### Proxy Configuration

The development server is configured to proxy API requests from `/api/*` to the backend service using `setupProxy.js`.