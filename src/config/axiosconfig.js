import axios from "axios";
import { REQUEST_LAB_REFRESH_TOKEN, REQUEST_USER_REFRESH_TOKEN } from "../config";
import { setData } from "../utils/local";
import { jwtDecode } from "jwt-decode";

export const axiosInstance = axios.create();

// Track refresh token request state
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (callback) => {
    refreshSubscribers.push(callback);
};

const onTokenRefreshed = (newToken) => {
    refreshSubscribers.forEach((callback) => callback(newToken));
    refreshSubscribers = [];
};

// Response Interceptor: Handle 401 & Refresh Token
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            if (isRefreshing) {
                // Wait until token refresh completes
                return new Promise((resolve) => {
                    subscribeTokenRefresh((newToken) => {
                        originalRequest.headers.Authorization = `Bearer ${newToken}`;
                        resolve(axiosInstance(originalRequest));
                    });
                });
            }

            isRefreshing = true;
            console.log("Refreshing token...");

            try {
                // Get refresh token
                let refreshToken = localStorage?.getItem("refresh_token");
                if (!refreshToken) {
                    console.error("No refresh token found. Redirecting to login.");
                    window.location.href = "/login";
                    return Promise.reject(error);
                }

                refreshToken = refreshToken.replace(/^"|"$/g, ""); // Clean token
                const decodedToken = jwtDecode(refreshToken);
                const API = decodedToken?.user_uid ? REQUEST_USER_REFRESH_TOKEN : REQUEST_LAB_REFRESH_TOKEN;

                const { data } = await axios.post(API, {}, {
                    headers: { Authorization: `Bearer ${refreshToken}` },
                });

                if (data?.data?.token) {

                    // Save the new token
                    setData("token", data.data.token);
                    onTokenRefreshed(data.data.token);

                    originalRequest.headers.Authorization = `Bearer ${data.data.token}`;
                    return axiosInstance(originalRequest);
                } else {
                    console.error("Token refresh failed. Redirecting to login.");
                    localStorage.removeItem("token");
                    localStorage.removeItem("refresh_token");
                    window.location.href = "/login";
                    return Promise.reject(error);
                }
            } catch (refreshError) {
                console.error("Token refresh failed:", refreshError);
                localStorage.removeItem("token");
                localStorage.removeItem("refresh_token");
                window.location.href = "/login";
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);
