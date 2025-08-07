import axios from 'axios';

const instance = axios.create({
    baseURL: (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'),
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    withCredentials: true
});

// Function to get CSRF token
const getCsrfToken = async () => {
    try {
        await instance.get('/sanctum/csrf-cookie');
    } catch (error) {
        console.error('Failed to get CSRF token:', error);
    }
};

// Add a request interceptor
instance.interceptors.request.use(
    async (config) => {
        // Only get CSRF token for mutation requests
        if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')) {
            await getCsrfToken();
        }
        
        // Add auth token if available
        const token = localStorage.getItem('pcpb_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor
instance.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Clear token and redirect to login
            localStorage.removeItem('pcpb_token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default instance; 