import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const STATUSES = ["Applied", "Online Test", "Interview", "Offer", "Rejected"];

export const getApplications = (params) =>
  api.get("/applications", { params }).then((r) => r.data.data);
export const getStats = () => api.get("/applications/stats").then((r) => r.data.data);
export const createApplication = (data) =>
  api.post("/applications", data).then((r) => r.data.data);
export const updateApplication = (id, data) =>
  api.put(`/applications/${id}`, data).then((r) => r.data.data);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);

export const getErrorMessage = (err) => {
  const data = err.response?.data;
  if (data?.errors?.length) return data.errors.join(", ");
  return data?.message || "Cannot reach the server. Is it running?";
};