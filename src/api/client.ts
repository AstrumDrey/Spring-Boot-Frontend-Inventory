import axios from "axios";

const apiClient = axios.create({
  baseURL: "https://spring-boot-backend-inventory.onrender.com/api/v1",
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "inexpected error";
    return Promise.reject(new Error(msg));
  },
);

export default apiClient;
