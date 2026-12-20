import { api } from "./api";
import { normalizeApplicationPayload } from "../utils/applicationPayload";

export const applicationService = {
  list: (params) => api.get("/applications", { params }),
  get: (id) => api.get(`/applications/${id}`),
  create: (payload) => api.post("/applications", normalizeApplicationPayload(payload, "create")),
  update: (id, payload) => api.put(`/applications/${id}`, normalizeApplicationPayload(payload, "update")),
  remove: (id) => api.delete(`/applications/${id}`),
};
