const API_URL = "http://localhost:5028/api";

export async function apiRequest(
  controller,
  method = "GET",
  id = null,
  data = null
) {
  const token = localStorage.getItem("token");

  const url = id !== null
    ? `${API_URL}/${controller}/${encodeURIComponent(id)}`
    : `${API_URL}/${controller}`;

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`
      })
    },
    body: data !== null ? JSON.stringify(data) : undefined
  });

  if (
    response.status === 401 &&
    controller !== "Auth/login" &&
    controller !== "Auth/register"
  ) {
    window.dispatchEvent(new Event("auth:expired"));
    throw new Error("Session expired");
  }

  if (!response.ok) {
    const text = await response.text();

    throw new Error(
      `${method} request failed for ${controller}: ${response.status} - ${text}`
    );
  }

  if (response.status === 204) {
    return;
  }

  const text = await response.text();

  return text ? JSON.parse(text) : undefined;
}

function createCrud(endpoint) {
  return {
    getAll: () =>
      apiRequest(endpoint),

    getById: (id) =>
      apiRequest(endpoint, "GET", id),

    add: (data) =>
      apiRequest(endpoint, "POST", null, data),

    update: (id, data) =>
      apiRequest(endpoint, "PUT", id, data),

    updateBatch: (id, data) =>
      apiRequest(`${endpoint}/batch`, "PUT", id, data),

    remove: (id) =>
      apiRequest(endpoint, "DELETE", id)
  };
}

// Rink and Facility Maintenance

export const rinkTempHumidity = createCrud("RinkTempHumidity");
export const iceDepthReadings = createCrud("IceDepthReadings");
export const facilityHvacFilter = createCrud("FacilityHvacFilter");
export const rinkDesHvacFilter = createCrud("RinkDesHvacFilter");
export const iceMaintenance = createCrud("IceMaintenance");
export const rinkMiscMaintenance = createCrud("RinkMiscMaintenance");

// Zamboni Maintenance

export const zambonis = createCrud("Zamboni");
export const maintenanceCategory = createCrud("MaintenanceCategory");
export const maintenanceChecks = createCrud("MaintenanceChecksAndRepair");
export const zamMaintenance = createCrud("ZamMaintenance");
export const zamSchedule = createCrud("ZamSchedule");

// Utilities

export const gasStats = createCrud("NaturalGasStats");
export const electricityStats = createCrud("ElectricityStats");
export const glycolMachine = createCrud("GlycolMachine");

// Custom Endpoints

export const getMaintenanceChecksByCategory = (categoryId) =>
  apiRequest(
    `MaintenanceChecksByCategory/category/${encodeURIComponent(categoryId)}`
  );

export const updateFacilityInventory = (adjustment) =>
  apiRequest("FacilityHvacFilter", "POST", null, adjustment);

// Authentication

export const loginWorker = (record) =>
  apiRequest("Auth/login", "POST", null, record);

export const registerWorker = (record) =>
  apiRequest("Auth/register", "POST", null, record);