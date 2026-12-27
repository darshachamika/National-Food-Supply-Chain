import axios from 'axios';

// Create a central instance
const api = axios.create({
    baseURL: import.meta.env.DEV ? 'http://localhost:8080/api' : '/api',
    timeout: 90000, withCredentials: true, // 🟢 CRITICAL: Allows browser to send/receive the JWT Cookie
    headers: {
        'Content-Type': 'application/json',
    }
});

export default api;
api.interceptors.request.use(async config=>{
 if(!['get','head','options'].includes(config.method)){
   const {data}=await api.get('/auth/csrf')
   if(typeof data?.token!=='string')throw new Error('Account service unavailable')
   if(!['X-XSRF-TOKEN','X-CSRF-TOKEN'].includes(data.header))throw new Error('Invalid session header')
   config.headers.set(data.header,data.token)
 }
 return config
})
