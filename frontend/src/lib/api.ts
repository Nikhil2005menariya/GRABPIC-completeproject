import axios from "axios";

const API_BASE = "http://localhost:5050/api";

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("grabpic_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const sendOtp = (data: { email: string }) =>
  api.post("/auth/send-otp", data);

export const verifyOtp = (data: { email: string; otp: string }) =>
  api.post("/auth/verify-otp", data);

export const setPassword = (data: { email: string; password: string }) =>
  api.post("/auth/set-password", data);

export const loginUser = (data: { email: string; password: string }) =>
  api.post("/auth/login", data);

// Events
export const createEvent = (data: { name: string }) =>
  api.post("/events", data);

export const joinEvent = (data: { eventCode: string }) =>
  api.post("/events/join", data);

export const getMyEvents = () =>
  api.get("/events/my-events");

export const getEventStatus = (eventId: string) =>
  api.get(`/events/${eventId}/status`);

export const deleteEvent = (eventId: string) =>
  api.delete(`/events/${eventId}`);

// Photos
export const getUploadUrl = (data: { eventId: string; fileName: string; fileType: string }) =>
  api.post("/photos/upload-url", data);

export const confirmUpload = (data: { photoId: string }) =>
  api.post("/photos/confirm-upload", data);

// Search
export const searchPhotos = (eventCode: string, selfie: File) => {
  const formData = new FormData();
  formData.append("eventCode", eventCode);
  formData.append("file", selfie);
  return api.post("/search", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const downloadAllPhotos = (
  eventCode: string,
  photoIds: string[]
) =>
  api.post(
    "/search/download-all",
    { eventCode, photoIds },
    { responseType: "blob" }
  );



export default api;
