// src/api/adminApi.js
import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_ADMIN_API_URL || "http://localhost:5000/admin"; // Flask backend base

// Retrieve admin token from localStorage
const getToken = () => localStorage.getItem("adminToken");

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token automatically to each request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Centralized error handling
const handleError = (error) => {
  console.error("API Error:", error);
  if (error.response) {
    throw new Error(
      `Error ${error.response.status}: ${
        error.response.data?.message || error.response.statusText
      }`
    );
  } else if (error.request) {
    throw new Error("No response from server. Please try again.");
  } else {
    throw new Error(error.message);
  }
};

// ------------------ AUTH ------------------ //
export const adminLogin = async (credentials) => {
  try {
    const response = await axiosInstance.post("/login", credentials);
    return response.data; // expected: { token: "..." }
  } catch (error) {
    handleError(error);
  }
};

// ------------------ STUDENTS ------------------ //
export const fetchScholarshipStudents = async () => {
  try {
    const response = await axiosInstance.get("/scholarship");
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const fetchLoanStudents = async () => {
  try {
    const response = await axiosInstance.get("/loan");
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const fetchBothStudents = async () => {
  try {
    const response = await axiosInstance.get("/both");
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// ------------------ APPROVE / REJECT ------------------ //
export const approveScholarship = async (id) => {
  try {
    const response = await axiosInstance.post(`/scholarship/${id}/approve`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const rejectScholarship = async (id) => {
  try {
    const response = await axiosInstance.post(`/scholarship/${id}/reject`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const approveLoan = async (id) => {
  try {
    const response = await axiosInstance.post(`/loan/${id}/approve`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const rejectLoan = async (id) => {
  try {
    const response = await axiosInstance.post(`/loan/${id}/reject`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const approveBoth = async (id) => {
  try {
    const response = await axiosInstance.post(`/both/${id}/approve`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const rejectBoth = async (id) => {
  try {
    const response = await axiosInstance.post(`/both/${id}/reject`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// ------------------ APPEALS ------------------ //
export const fetchAppeals = async () => {
  try {
    const response = await axiosInstance.get("/appeals");
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const approveAppeal = async (id) => {
  try {
    const response = await axiosInstance.post(`/appeals/${id}/approve`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const rejectAppeal = async (id) => {
  try {
    const response = await axiosInstance.post(`/appeals/${id}/reject`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// ------------------ DISBURSEMENT ------------------ //
export const disburseFunds = async (data) => {
  try {
    const response = await axiosInstance.post("/disburse", data);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

export const fetchDisbursementProgress = async () => {
  try {
    const response = await axiosInstance.get("/disbursement-progress");
    return response.data;
  } catch (error) {
    handleError(error);
  }
};
