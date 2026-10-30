const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("mentora_token");
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(`Unable to connect to the server at ${API_URL}. Make sure the backend is running and try again.`);
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.error || "Something went wrong. Please try again.");
  }
  return body;
}

export function saveSession({ token, user }) {
  localStorage.setItem("mentora_token", token);
  localStorage.setItem("mentora_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("mentora_token");
  localStorage.removeItem("mentora_user");
}
