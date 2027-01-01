const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("mentora_token");
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(!isFormData ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(`Unable to connect to the server at ${API_URL}. Make sure the backend is running and try again.`);
  }

  const responseText = await response.text();
  let body = {};
  if (responseText) {
    try {
      const parsedBody = JSON.parse(responseText);
      if (parsedBody && typeof parsedBody === "object") body = parsedBody;
    } catch (parseError) {
      if (!(parseError instanceof SyntaxError)) throw parseError;
    }
  }
  if (!response.ok) {
    const message =
      typeof body.error === "string"
        ? body.error
        : response.status === 404
          ? `The server could not find ${path}. Restart the backend to load the latest API routes.`
          : `The server returned HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}. Please try again.`;
    throw Object.assign(new Error(message), { status: response.status });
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
