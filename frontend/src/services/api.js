// frontend/src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 secondes timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour logging
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Erreur requête:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log('✅ Réponse reçue:', response.status);
    return response;
  },
  (error) => {
    console.error('❌ Erreur réponse:', error.response?.status, error.message);

    // Messages d'erreur user-friendly
    if (error.code === 'ECONNREFUSED') {
      error.userMessage = 'Serveur inaccessible. Vérifiez que le backend est démarré.';
    } else if (error.response?.status === 413) {
      error.userMessage = 'Fichier trop volumineux (max 5MB).';
    } else if (error.response?.status === 400) {
      error.userMessage = 'Format de fichier non supporté. Utilisez JPG ou PNG.';
    } else if (error.response?.status >= 500) {
      error.userMessage = 'Erreur serveur. Réessayez plus tard.';
    } else {
      error.userMessage = 'Une erreur est survenue. Réessayez.';
    }

    return Promise.reject(error);
  }
);

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await api.post('/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        console.log(`📤 Upload: ${percentCompleted}%`);
      },
    });

    return response.data;
  } catch (error) {
    console.error('Erreur upload:', error);
    throw error;
  }
};

export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw error;
  }
};

export default api;