// Test connection to backend
fetch('/api/')
  .then(response => response.json())
  .then(data => console.log('Backend connection successful:', data))
  .catch(error => console.error('Backend connection failed:', error));