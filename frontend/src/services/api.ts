import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

export const getRoles = () => api.get('/dashboard/roles');
export const getCandidatesByRole = (roleId: string) => api.get(`/dashboard/role/${roleId}`);
export const getCandidateHistory = (phone: string) => api.get(`/dashboard/candidate/${phone}`);
export const applyForRole = (data: any) => api.post('/applications/apply', data);
export const overrideDecision = (data: { applicationId: number, targetBucket: string, reason: string }) => 
  api.post('/dashboard/override', data);

export default api;
