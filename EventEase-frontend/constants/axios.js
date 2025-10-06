// constants/axios.js
import axios from 'axios';

// Server configuration with fallback options
const SERVER_CONFIGS = [
  // Primary server (update this to your actual server IP)
  'http://0.0.0.0:8000',
  'http://192.168.1.12:8000',
  // Fallback servers
  'http://localhost:8000',
  'http://127.0.0.1:8000',
  // Add your actual server IP here
  'http://10.0.2.2:8000', // Android emulator localhost
];

let currentServerIndex = 0;
let LARAVEL_BASE_URL = SERVER_CONFIGS[currentServerIndex];

const api = axios.create({
  baseURL: LARAVEL_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000, // Reduced timeout for faster failure detection
});

// Enhanced request interceptor with better logging
api.interceptors.request.use(
  (config) => {
    try {
      console.log('[API] Request:', `${config.baseURL?.replace(/\/$/, '')}/${String(config.url || '').replace(/^\//, '')}`);
      console.log('[API] Method:', config.method?.toUpperCase());
      console.log('[API] Data:', config.data);
      
      // Add request timestamp for debugging
      config.metadata = { startTime: new Date() };
    } catch (error) {
      console.log('[API] Request logging error:', error);
    }
    return config;
  },
  (error) => {
    console.error('[API] Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Enhanced response interceptor with automatic server switching
api.interceptors.response.use(
  (response) => {
    // Calculate request duration
    const duration = response.config.metadata?.startTime 
      ? new Date() - response.config.metadata.startTime 
      : 'unknown';
    
    console.log('[API] Response:', response.status, response.data);
    console.log('[API] Duration:', `${duration}ms`);
    return response;
  },
  async (error) => {
    console.error('[API] Response error:', error);
    
    // Handle network errors
    if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      console.log('[API] Network error detected, trying next server...');
      
      // Try next server if available
      if (currentServerIndex < SERVER_CONFIGS.length - 1) {
        currentServerIndex++;
        LARAVEL_BASE_URL = SERVER_CONFIGS[currentServerIndex];
        api.defaults.baseURL = LARAVEL_BASE_URL;
        
        console.log('[API] Switched to server:', LARAVEL_BASE_URL);
        
        // Retry the original request
        try {
          return await api.request(error.config);
        } catch (retryError) {
          console.error('[API] Retry failed:', retryError);
        }
      }
      
      // All servers failed
      console.error('[API] All servers failed. Please check your network connection.');
    }
    
    return Promise.reject(error);
  }
);

// Function to reset server configuration
export const resetServerConfig = () => {
  currentServerIndex = 0;
  LARAVEL_BASE_URL = SERVER_CONFIGS[currentServerIndex];
  api.defaults.baseURL = LARAVEL_BASE_URL;
  console.log('[API] Reset to primary server:', LARAVEL_BASE_URL);
};

// Function to manually set server URL
export const setServerURL = (url) => {
  LARAVEL_BASE_URL = url;
  api.defaults.baseURL = LARAVEL_BASE_URL;
  console.log('[API] Manual server set:', LARAVEL_BASE_URL);
};

// Function to get current server URL
export const getCurrentServerURL = () => LARAVEL_BASE_URL;

// Function to get server configuration info
export const getServerInfo = () => ({
  current: LARAVEL_BASE_URL,
  index: currentServerIndex,
  total: SERVER_CONFIGS.length,
  all: SERVER_CONFIGS
});

// Function to test server connectivity
export const testServerConnection = async () => {
  try {
    const response = await api.get('/api/health', { timeout: 5000 });
    console.log('[API] Server connection test successful:', response.status);
    return true;
  } catch (error) {
    console.error('[API] Server connection test failed:', error);
    return false;
  }
};

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.Authorization = `Bearer ${token}`;
    console.log('[API] Auth token set');
  } else {
    delete api.defaults.headers.Authorization;
    console.log('[API] Auth token removed');
  }
};

export default api;
