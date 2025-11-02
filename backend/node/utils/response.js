// utils/response.js
/**
 * Standardized API response
 */
export function success(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function error(res, error, status = 400) {
  return res.status(status).json({ success: false, error });
}

export default { success, error };