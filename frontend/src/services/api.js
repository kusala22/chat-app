import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const fetchMessages = async (userId) => {
  const response = await api.get("/messages", { params: { userId } });
  return response.data;
};

export const createMessage = async (content) => {
  const response = await api.post("/messages", { content });
  return response.data;
};

export const deleteMessageById = async (id, type, userId) => {
  const response = await api.delete(`/messages/${id}`, {
    data: { type, userId },
  });
  return response.data;
};

export const pinMessageById = async (id, pinned) => {
  const response = await api.patch(`/messages/${id}/pin`, { pinned });
  return response.data;
};
