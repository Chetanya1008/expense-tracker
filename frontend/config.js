/**
 * API Configuration
 * Update this with your deployed backend URL
 */

// For local development
// const API_BASE_URL = 'http://localhost:5000/api';

// For production - Update this with your Render/Railway backend URL
const API_BASE_URL = 'http://localhost:5000/api';

// Export for use in app.js
window.API_CONFIG = {
  BASE_URL: API_BASE_URL,
  ENDPOINTS: {
    EXPENSES: `${API_BASE_URL}/expenses`,
    STATS: `${API_BASE_URL}/expenses/stats`
  }
};