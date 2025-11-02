// -------------------------------------------------------
// 🧠 Wildstride Python FastAPI Bridge Service
// -------------------------------------------------------

import axios from "axios";
import logger from "../utils/logger.js";

// -------------------------------------------------------
// ⚙️ Base Configuration
// -------------------------------------------------------
const PYTHON_API_BASE = process.env.PYTHON_API_BASE || "http://127.0.0.1:8000";

const apiClient = axios.create({
  baseURL: PYTHON_API_BASE,
  timeout: 10000, // 10 seconds for AI-heavy endpoints
  headers: { "Content-Type": "application/json" },
});

// -------------------------------------------------------
// 🔁 Retry Logic with Exponential Backoff + Jitter
// -------------------------------------------------------
async function withRetry(fn, retries = 3, delay = 1000) {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    const jitter = Math.random() * 300;
    const nextDelay = delay * 2 + jitter;
    logger.warn(`⚠️ Retrying PythonBridge request (${retries - 1} left) after ${Math.round(nextDelay)}ms: ${error.message}`);
    await new Promise((r) => setTimeout(r, nextDelay));
    return withRetry(fn, retries - 1, nextDelay);
  }
}

// -------------------------------------------------------
// 🚀 Python Bridge Service API
// -------------------------------------------------------
const pythonBridge = {
  /**
   * Sends a POST request to Python FastAPI.
   * Automatically forwards JWT token from Node → Python.
   */
  async post(path, data, { token, ...config } = {}) {
    return withRetry(async () => {
      const startTime = Date.now();
      try {
        const res = await apiClient.post(path, data, {
          ...config,
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            "Content-Type": "application/json",
          },
        });
        const duration = Date.now() - startTime;
        logger.info(`✅ [PythonBridge] POST ${path} (${res.status}) in ${duration}ms`);
        return res.data;
      } catch (err) {
        const detail = err.response?.data?.detail || err.message;
        const code = err.response?.status || 500;
        logger.error(`❌ [PythonBridge] POST ${path} failed (${code}): ${detail}`);
        throw new Error(detail);
      }
    });
  },

  /**
   * Sends a GET request to Python FastAPI.
   * Automatically forwards JWT token from Node → Python.
   */
  async get(path, params = {}, { token, ...config } = {}) {
    return withRetry(async () => {
      const startTime = Date.now();
      try {
        const res = await apiClient.get(path, {
          params,
          ...config,
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            "Content-Type": "application/json",
          },
        });
        const duration = Date.now() - startTime;
        logger.info(`✅ [PythonBridge] GET ${path} (${res.status}) in ${duration}ms`);
        return res.data;
      } catch (err) {
        const detail = err.response?.data?.detail || err.message;
        const code = err.response?.status || 500;
        logger.error(`❌ [PythonBridge] GET ${path} failed (${code}): ${detail}`);
        throw new Error(detail);
      }
    });
  },
};

export default pythonBridge;
