import axios from 'axios';

// Create a central instance
const api = axios.create({
    baseURL: import.meta.env.DEV ? 'http://localhost:8080/api' : '/api',
    withCredentials: true, // 🟢 CRITICAL: Allows browser to send/receive the JWT Cookie
    headers: {
        'Content-Type': 'application/json',
    }
});

export default api;