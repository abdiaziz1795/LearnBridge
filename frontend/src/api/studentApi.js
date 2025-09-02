import axios from "axios";

const API_BASE_URL = "/api/student";

// ----------------------------
// Utility: Auth Token Headers
// ----------------------------
const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ----------------------------
// County & Constituency APIs
// ----------------------------
export const getCounties = async () => {
  const response = await axios.get(`${API_BASE_URL}/counties`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const getConstituencies = async (countyCode) => {
  const response = await axios.get(`${API_BASE_URL}/counties/${countyCode}/constituencies`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// Personal Info
// ----------------------------
export const getPersonalInfo = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/personal/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const savePersonalInfo = async (studentId, data) => {
  const response = await axios.put(`${API_BASE_URL}/personal/${studentId}`, data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// Residence Info
// ----------------------------
export const getResidence = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/residence/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const saveResidence = async (studentId, data) => {
  const response = await axios.put(`${API_BASE_URL}/residence/${studentId}`, data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// Education Info
// ----------------------------
export const getEducationInfo = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/education/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const saveEducationInfo = async (studentId, data) => {
  const response = await axios.put(`${API_BASE_URL}/education/${studentId}`, data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// Institution Info
// ----------------------------
export const getInstitutionInfo = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/institution/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const saveInstitutionInfo = async (studentId, data) => {
  const response = await axios.put(`${API_BASE_URL}/institution/${studentId}`, data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// Parents Info
// ----------------------------
export const getParentsInfo = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/parents/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const saveParentsInfo = async (studentId, data) => {
  const response = await axios.put(`${API_BASE_URL}/parents/${studentId}`, data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// File Upload (Documents, ID scans, etc.)
// ----------------------------
export const uploadStudentFile = async (studentId, file, fileType = "document") => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", fileType);

  const response = await axios.post(`${API_BASE_URL}/upload/${studentId}`, formData, {
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// ----------------------------
// Fetch All Student Data (for prefill)
// ----------------------------
export const getStudentData = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/all/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// Financial Literacy Quiz API
// ----------------------------
export const getFinancialLiteracyQuiz = async () => {
  const response = await axios.get(`${API_BASE_URL}/quiz/financial-literacy`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const saveFinancialLiteracyProgress = async (payload) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/quiz/financial-literacy/progress`,
      payload,
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch {
    return null;
  }
};

export const submitFinancialLiteracyQuiz = async (payload) => {
  const response = await axios.post(
    `${API_BASE_URL}/quiz/financial-literacy/submit`,
    payload,
    { headers: getAuthHeaders() }
  );
  return response.data;
};

// ----------------------------
// Loan Application: Guarantors & Payment Details
// ----------------------------
export const getGuarantors = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/loan/guarantors/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const saveGuarantors = async (studentId, guarantors) => {
  const response = await axios.post(
    `${API_BASE_URL}/loan/guarantors/${studentId}`,
    { guarantors },
    { headers: getAuthHeaders() }
  );
  return response.data;
};

export const getPaymentDetails = async (studentId) => {
  const response = await axios.get(`${API_BASE_URL}/loan/payment/${studentId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const savePaymentDetails = async (studentId, data) => {
  const response = await axios.put(`${API_BASE_URL}/loan/payment/${studentId}`, data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// Final Loan Application Submission
// ----------------------------
export const submitLoanApplication = async (studentId) => {
  const response = await axios.post(`${API_BASE_URL}/loan/submit/${studentId}`, null, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

// ----------------------------
// NEW: Profile Completion APIs
// ----------------------------
export const getProfileCompletion = async () => {
  const response = await axios.get(`${API_BASE_URL}/complete-profile`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const saveCompleteProfile = async (data) => {
  const response = await axios.post(`${API_BASE_URL}/complete-profile`, data, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const sendScholarshipEmail = async ({ studentId, email }) => {
  const response = await axios.post(
    `${API_BASE_URL}/send-scholarship-email`,
    { studentId, email },
    { headers: getAuthHeaders() }
  );
  return response.data;
};
