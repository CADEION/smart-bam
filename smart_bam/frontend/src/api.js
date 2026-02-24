// API base URL — in production, this points to the Render backend
// In development, Vite proxy handles /api -> localhost:8000
const API_BASE = import.meta.env.VITE_API_URL || '/api'

export default API_BASE
