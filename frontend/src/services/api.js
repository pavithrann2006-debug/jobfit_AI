import axios from "axios";

const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api/v1`;
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("jobfit_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle unauthorized
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("jobfit_token");
      localStorage.removeItem("jobfit_user");
      window.location.href = "/login";
    }

    return Promise.reject(err);
  }
);

// ---------- Auth ----------
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/me", data),
};

// ---------- Resume ----------
export const resumeAPI = {
  upload: (formData) =>
    api.post("/resume/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  getLatest: () => api.get("/resume/latest"),
  list: () => api.get("/resume/list"),
};

// ---------- Job Match ----------
export const jobMatchAPI = {
  analyze: (data) => api.post("/job-match/analyze", data),
  history: () => api.get("/job-match/history"),
};

// ---------- Roadmap ----------
export const roadmapAPI = {
  generate: (params) =>
    api.post("/roadmap/generate", null, {
      params,
    }),
  getLatest: () => api.get("/roadmap/latest"),
};

// ---------- AI Writer ----------
export const aiWriterAPI = {
  rewriteBullet: (data) => api.post("/ai-writer/rewrite-bullet", data),
  generateCoverLetter: (data) =>
    api.post("/ai-writer/cover-letter", data),
};

// ---------- Interview ----------
export const interviewAPI = {
  generateQuestions: (data) =>
    api.post("/interview/questions", data),
  evaluateAnswer: (data) =>
    api.post("/interview/evaluate-answer", data),
  submitInterview: (data) =>
    api.post("/interview/submit", data),
  history: () => api.get("/interview/history"),
};

// ---------- Chat ----------
export const chatAPI = {
  sendMessage: (data) => api.post("/chat/message", data),
};

// ---------- GitHub & LinkedIn ----------
export const analyzeAPI = {
  github: (data) => api.post("/analyze/github", data),
  linkedin: (data) => api.post("/analyze/linkedin", data),
};

// ---------- Tracker ----------
export const trackerAPI = {
  list: () => api.get("/tracker/"),
  create: (data) => api.post("/tracker/", data),
  update: (id, data) => api.put(`/tracker/${id}`, data),
  delete: (id) => api.delete(`/tracker/${id}`),
  stats: () => api.get("/tracker/stats"),
};

// ---------- Community ----------
export const communityAPI = {
  getPosts: (category) =>
    api.get("/community/posts", {
      params: { category },
    }),
  createPost: (data) => api.post("/community/posts", data),
  likePost: (id) => api.post(`/community/posts/${id}/like`),
  deletePost: (id) => api.delete(`/community/posts/${id}`),
};

// ---------- Recruiter ----------
export const recruiterAPI = {
  rankCandidates: (formData, jd) =>
    api.post(
      `/recruiter/rank-candidates?job_description=${encodeURIComponent(jd)}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    ),

  salaryEstimate: (params) =>
    api.get("/recruiter/salary-estimate", {
      params,
    }),
};

export default api;