import axios from 'axios';

const api = axios.create({
    baseURL: (() => {
        let url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        // Remove trailing slash if present
        if (url.endsWith('/')) url = url.slice(0, -1);
        // Ensure it ends with /api
        if (!url.endsWith('/api')) url += '/api';
        return url;
    })(),
    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
