# ACE_DB File Manager UI

[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC.svg)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A modern, responsive file manager web interface. This project is a standalone frontend template with built-in mock data, providing a fully interactive experience without the need for a live backend.

**Live Repository:** [https://github.com/rajjitlai/File-Manager-UI](https://github.com/rajjitlai/File-Manager-UI)

## 🚀 Features

- **Standalone Template:** Operates entirely in the browser using in-memory mock data.
- **Responsive Design:** Optimized for both mobile and desktop views.
- **Unified Component Architecture:** Consolidated redundant folder/file views into robust, reusable pages.
- **File Operations:** 
  - Navigate folders with a dynamic breadcrumb system.
  - Create folders and text files.
  - Upload simulation.
  - Rename and delete files/folders.
  - Mocked storage usage tracking.
- **Interactive Previews:** Dedicated viewers for text, images, and common file formats.
- **Code Editor:** Edit text-based files directly in the browser with save simulation.
- **SPA Routing:** Smooth navigation using React Router v7 with path-based parameters.
- **Theme Support:** Toggable light and dark modes with persistent state.

## 🛠️ Tech Stack

- **Frontend Framework:** React 18
- **Routing:** React Router DOM v7
- **Styling:** Tailwind CSS with PostCSS
- **Icons:** React Icons (Feather Icons set)
- **State Management:** React Context API (File, Theme)
- **Mock Service:** Custom in-memory API utility

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [npm](https://www.npmjs.com/)

### Installation & Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rajjitlai/File-Manager-UI.git
   cd File-Manager-UI
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   # or
   npm start
   ```

The application will be available at `http://localhost:3000`.

## 📂 Project Structure

- `src/components/`: Reusable UI components (Modals, UI primitives, File displays).
- `src/contexts/`: Global state management for Files and Themes.
- `src/pages/`: Main view components (Dashboard, FolderView, FileView).
- `src/utils/api.js`: The heart of the template—simulates all backend operations.
- `src/utils/fileUtils.js`: Helper functions for file types, icons, and formatting.

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
Maintained by **Rajjit Laishram**, 2026.
