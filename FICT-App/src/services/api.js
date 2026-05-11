// src/services/api.js
import axios from 'axios';

// UPDATE THIS URL when you deploy your Node.js server
// Currently pointing to local machine
const API_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Lecturer: Submit a Report
export const submitReport = async (reportData, token) => {
  try {
    const response = await api.post('/reports', reportData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// PRL / PL: Get all reports
export const getAllReports = async (token) => {
  try {
    const response = await api.get('/reports', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Lecturer: Get course details (For auto-filling student count)
export const getCourseDetails = async (courseCode, token) => {
  try {
    const response = await api.get(`/courses/${courseCode}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    // If course not found, return null or 0
    return null;
  }
};

export default api;