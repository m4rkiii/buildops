const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://buildops-api-33fl.onrender.com';

function getAuthHeaders() {
  let token = localStorage.getItem('buildops_token');
  if (!token) {
    try {
      const supabaseAuth = JSON.parse(localStorage.getItem('buildops_supabase_auth') || '{}');
      token = supabaseAuth?.access_token;
    } catch {
      // Ignore parse error
    }
  }
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status} Error`);
  }
  return data;
}

async function safeFetch(url, options = {}) {
  try {
    const res = await fetch(url, options);
    return await handleResponse(res);
  } catch (err) {
    if (err.name === 'TypeError' && (err.message.includes('fetch') || err.message.includes('Failed'))) {
      throw new Error(`Backend server unavailable (${API_BASE_URL}). Set VITE_API_BASE_URL in Render environment variables to your live API URL.`);
    }
    throw err;
  }
}

// Local Storage Cache Helpers
function getCachedProjects() {
  try {
    const raw = localStorage.getItem('buildops_cached_projects');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCachedProjects(projects) {
  try {
    localStorage.setItem('buildops_cached_projects', JSON.stringify(projects));
  } catch {
    // Ignore quota errors
  }
}

// Projects API
export async function getProjects() {
  try {
    const data = await safeFetch(`${API_BASE_URL}/projects`, {
      headers: getAuthHeaders()
    });
    if (data && Array.isArray(data.projects)) {
      // Deduplicate projects by ID and project_name
      const seenIds = new Set();
      const seenNames = new Set();
      const uniqueProjects = [];

      for (const p of data.projects) {
        if (!p || !p.project_id) continue;
        const normName = (p.project_name || '').trim().toLowerCase();
        if (!seenIds.has(p.project_id) && !seenNames.has(normName)) {
          seenIds.add(p.project_id);
          seenNames.add(normName);
          uniqueProjects.push(p);
        }
      }

      saveCachedProjects(uniqueProjects);
      return { projects: uniqueProjects };
    }
    return data;
  } catch (err) {
    const cached = getCachedProjects();
    if (cached.length > 0) {
      console.warn('[API Cache Warning] Serving cached projects due to error:', err.message);
      return { projects: cached, isOffline: true };
    }
    throw err;
  }
}

export async function getProjectById(id) {
  return safeFetch(`${API_BASE_URL}/projects/${id}`, {
    headers: getAuthHeaders()
  });
}

export async function createProject(projectData) {
  const result = await safeFetch(`${API_BASE_URL}/projects`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(projectData)
  });
  if (result && result.project) {
    const cached = getCachedProjects();
    saveCachedProjects([result.project, ...cached]);
  }
  return result;
}

export async function updateProject(id, projectData) {
  const result = await safeFetch(`${API_BASE_URL}/projects/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(projectData)
  });
  if (result && result.project) {
    const cached = getCachedProjects().map(p => p.project_id === id ? { ...p, ...result.project } : p);
    saveCachedProjects(cached);
  }
  return result;
}

export async function deleteProject(id) {
  // Purge from cache immediately so it never revives
  const currentCached = getCachedProjects();
  saveCachedProjects(currentCached.filter(p => p && p.project_id !== id));

  try {
    const result = await safeFetch(`${API_BASE_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return result;
  } catch (err) {
    // If the server reported "not found" (404), it's already deleted on the server, so treat as success!
    if (err.message && err.message.toLowerCase().includes('not found')) {
      return { message: 'Project removed successfully', project_id: id };
    }
    throw err;
  }
}

// Milestones API
export async function getMilestones(projectId) {
  return safeFetch(`${API_BASE_URL}/projects/${projectId}/milestones`, {
    headers: getAuthHeaders()
  });
}

export async function createMilestone(projectId, milestoneData) {
  return safeFetch(`${API_BASE_URL}/projects/${projectId}/milestones`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(milestoneData)
  });
}

export async function updateMilestone(projectId, milestoneId, milestoneData) {
  return safeFetch(`${API_BASE_URL}/projects/${projectId}/milestones/${milestoneId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(milestoneData)
  });
}

export async function deleteMilestone(projectId, milestoneId) {
  return safeFetch(`${API_BASE_URL}/projects/${projectId}/milestones/${milestoneId}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
}

// Notifications API
export async function getNotifications() {
  return safeFetch(`${API_BASE_URL}/notifications`, {
    headers: getAuthHeaders()
  });
}

export async function getProjectNotifications(projectId) {
  return safeFetch(`${API_BASE_URL}/notifications/project/${projectId}`, {
    headers: getAuthHeaders()
  });
}

export async function getProjectDigest(projectId) {
  return safeFetch(`${API_BASE_URL}/projects/${projectId}/digest`, {
    headers: getAuthHeaders()
  });
}

// NCA Category Classification API
export async function getNcaCategory(projectId) {
  return safeFetch(`${API_BASE_URL}/projects/${projectId}/nca-category`, {
    headers: getAuthHeaders()
  });
}

/**
 * Preview NCA classification without a saved project (used in ProjectModal).
 * Pass budget (KSh), type, start date and end date.
 */
export async function previewNcaCategory({ budget, type, start, end }) {
  const params = new URLSearchParams();
  if (budget !== undefined && budget !== '') params.set('budget', budget);
  if (type) params.set('type', type);
  if (start) params.set('start', start);
  if (end) params.set('end', end);
  return safeFetch(`${API_BASE_URL}/projects/preview/nca-category?${params.toString()}`, {
    headers: getAuthHeaders()
  });
}
