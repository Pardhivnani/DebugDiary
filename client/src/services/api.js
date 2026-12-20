const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

async function request(path, { signal, method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error("Unable to reach the DebugDiary API. Check the server connection and try again.");
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The DebugDiary API returned an invalid response.");
  }

  if (!response.ok || payload.success !== true) {
    throw new Error(payload.error?.message || "The request could not be completed.");
  }

  return payload.data;
}

export function getDashboardStats(options) {
  return request("/dashboard/stats", options);
}

export function getBugs(params, options) {
  const query = params?.toString();
  return request(`/bugs${query ? `?${query}` : ""}`, options);
}

export function getBug(id, options) {
  return request(`/bugs/${encodeURIComponent(id)}`, options);
}

export function createBug(data) {
  return request("/bugs", { method: "POST", body: data });
}


export function updateBug(id, data) {
  const payload = {
    title: data.title,
    description: data.description,
    category: data.category,
    priority: data.priority,
    status: data.status,
    resolution: data.resolution,
    solutionNotes: data.solutionNotes,
  };

  return request(`/bugs/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
  });
}


export function updateBugStatus(id, status) {
  return request(`/bugs/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export function deleteBug(id) {
  return request(`/bugs/${encodeURIComponent(id)}`, { method: "DELETE" });
}
