import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Test connection to backend
fetch('/api/')
  .then(response => response.json())
  .then(data => console.log('Backend connection successful:', data))
  .catch(error => console.error('Backend connection failed:', error));

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);