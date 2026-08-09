import { API_URL, fetchWithAuth } from './api';

export const documentService = {
  getDocuments: async (token) => {
    const res = await fetchWithAuth('/documents', {}, token);
    const result = await res.json();
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'Failed to load documents');
    }
    return result.data?.documents || result;
  },

  getDocumentById: async (id, token) => {
    const res = await fetchWithAuth(`/documents/${id}`, {}, token);
    const result = await res.json();
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'Failed to load document details');
    }
    return result.data?.document || result;
  },

  uploadDocument: async (formData, token) => {
    const res = await fetchWithAuth('/documents/upload', {
      method: 'POST',
      body: formData,
    }, token);
    const result = await res.json();
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'Upload failed');
    }
    return result.data?.document || result;
  },

  processDocument: async (id, token) => {
    const res = await fetchWithAuth(`/documents/${id}/process`, {
      method: 'POST',
    }, token);
    const result = await res.json();
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'Failed to start processing');
    }
    return result.data?.document || result;
  },

  deleteDocument: async (id, token) => {
    const res = await fetchWithAuth(`/documents/${id}`, { method: 'DELETE' }, token);
    const result = await res.json();
    if (!res.ok || result.success === false) {
      throw new Error(result.message || 'Failed to delete document');
    }
    return result;
  },
};
