import axios from "axios";

// Base URL for your auth routes
const API_URL = "http://127.0.0.1:5000/api/auth";

// Student registration
export const registerStudent = async ({ fullname, email, password }) => {
  try {
    const response = await axios.post(`${API_URL}/register`, {
      fullname,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Registration failed" };
  }
};

// Student login
export const loginStudent = async ({ email, password }) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Login failed" };
  }
};

// Admin login
export const loginAdmin = async ({ username, password }) => {
  try {
    const response = await axios.post(`${API_URL}/admin/login`, {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Admin login failed" };
  }
};

// Reset password (request reset link)
export const resetPassword = async ({ email }) => {
  try {
    const response = await axios.post(`${API_URL}/reset-password`, {
      email,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Password reset failed" };
  }
};

// Confirm password reset (with token + new password)
export const confirmResetPassword = async ({ token, newPassword }) => {
  try {
    const response = await axios.post(`${API_URL}/reset-password/confirm`, {
      token,
      new_password: newPassword,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Password reset confirmation failed" };
  }
};

// Get logged-in student profile (requires token)
export const getStudentProfile = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch student profile" };
  }
};
