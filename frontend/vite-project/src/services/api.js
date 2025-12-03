import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// RFP endpoints
export const rfpAPI = {
  createRFP: (naturalLanguageInput) =>
    apiClient.post('/rfps', { naturalLanguageInput }),
  getRFPs: () => apiClient.get('/rfps'),
  getRFPById: (id) => apiClient.get(`/rfps/${id}`),
  updateRFP: (id, data) => apiClient.put(`/rfps/${id}`, data),
  deleteRFP: (id) => apiClient.delete(`/rfps/${id}`),
};

// Vendor endpoints
export const vendorAPI = {
  createVendor: (vendorData) => apiClient.post('/vendors', vendorData),
  getVendors: () => apiClient.get('/vendors'),
  getVendorById: (id) => apiClient.get(`/vendors/${id}`),
  updateVendor: (id, data) => apiClient.put(`/vendors/${id}`, data),
  deleteVendor: (id) => apiClient.delete(`/vendors/${id}`),
};

// Proposal endpoints
export const proposalAPI = {
  sendRFPToVendors: (rfpId, vendorIds) =>
    apiClient.post('/proposals/send', { rfpId, vendorIds }),
  checkForProposals: () => apiClient.post('/proposals/check'),
  getProposalsByRFP: (rfpId) => apiClient.get(`/proposals/rfp/${rfpId}`),
  evaluateProposals: (rfpId) => apiClient.post(`/proposals/evaluate/${rfpId}`),
};

export default apiClient;
