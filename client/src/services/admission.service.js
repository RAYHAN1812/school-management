import { api, unwrap, unwrapWithMeta } from './api';

export const admissionService = {
  list: (params) => api.get('/admissions', { params }).then(unwrapWithMeta),
  update: (id, payload) => api.patch(`/admissions/${id}`, payload).then(unwrap),
  remove: (id) => api.delete(`/admissions/${id}`).then(unwrap),
};
