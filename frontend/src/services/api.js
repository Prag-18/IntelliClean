// Use IPv4 loopback by default to avoid resolving localhost to ::1
// where a different local service may be listening.
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

/**
 * Shared POST helper for backend simulation endpoints.
 */
const postJson = async (path, payload) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = "";

    try {
      const errorJson = await response.json();
      detail = errorJson?.detail ? `: ${errorJson.detail}` : "";
    } catch (parseError) {
      // Keep fallback message when response body is not JSON.
      detail = "";
    }

    throw new Error(
      `Backend request failed (${response.status} ${response.statusText})${detail}`
    );
  }

  return response.json();
};

/**
 * Calls FastAPI pathfinding endpoint.
 * Expected usage:
 * fetchPathfind({ grid, start, goal, algorithm })
 */
export const fetchPathfind = async ({ grid, start, goal, algorithm }) => {
  return postJson("/pathfind", { grid, start, goal, algorithm });
};

/**
 * Calls FastAPI simulation endpoint.
 * Expected usage:
 * fetchSimulate({ grid, start, goal, mode, algorithm })
 */
export const fetchSimulate = async ({ grid, start, goal, mode, algorithm }) => {
  return postJson("/simulate", { grid, start, goal, mode, algorithm });
};

/**
 * Uploads an image and converts it into a grid on the backend.
 */
export const uploadLayoutImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/upload-layout`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    let detail = "";

    try {
      const errorJson = await response.json();
      detail = errorJson?.detail ? `: ${errorJson.detail}` : "";
    } catch (parseError) {
      detail = "";
    }

    throw new Error(
      `Layout upload failed (${response.status} ${response.statusText})${detail}`
    );
  }

  return response.json();
};
