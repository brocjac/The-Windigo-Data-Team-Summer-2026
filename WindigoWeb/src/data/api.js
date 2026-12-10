const API_URL = "http://localhost:5028/api";

async function apiGet(endpoint) {
  const token = localStorage.getItem('token')

  const response = await fetch(`${API_URL}/${endpoint}`, {
    headers: {
      ...(token && {
        Authorization: `Bearer ${token}`
      })
    }
  })

  if (response.status === 401) {
    window.dispatchEvent(new Event('auth:expired'))
    throw new Error('Session expired')
  }

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  if (!response.ok) {
    const text = await response.text()
    console.error('API response:', text)

    throw new Error(
      `API request failed: ${response.status} - ${text}`
    )
  }

  return response.json()
}

async function apiPost(endpoint, data) {
  const token = localStorage.getItem('token')

  const response = await fetch(`${API_URL}/${endpoint}`, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',

      ...(token && {
        Authorization: `Bearer ${token}`
      })
    },

    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const text = await response.text()
    console.error('API response:', text)

    throw new Error(
      `API request failed: ${response.status} - ${text}`
    )
  }

  return response.json()
}

export async function updateRinkTempHumidity(id, reading) {
  const response = await fetch(
    `/api/RinkTempHumidity/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify(reading)
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update rink reading.");
  }

  if (response.status === 204) {
    return;
  }

  return await response.json();
}

export const getRinkTempHumidity = () =>
    apiGet('RinkTempHumidity')

export const addRinkTempHumidity = (reading) =>
    apiPost('RinkTempHumidity', reading)

export const getIceDepthReadings = () =>
    apiGet('IceDepthReadings')

export const addIceDepthReadings = (reading) =>
    apiPost('IceDepthReadings', reading)

export const getFacilityHvacFilter = () =>
    apiGet('FacilityHvacFilter')

export const addFacilityHvacFilter = (reading) =>
    apiPost('FacilityHvacFilter', reading)

export const updateFacilityInventory = (adjustment) =>
    apiPost('FacilityHvacFilter', adjustment)

export const getRinkDesHvacFilter = () =>
    apiGet('RinkDesHvacFilter')

export const addRinkDesHvacFilter = (reading) =>
    apiPost('RinkDesHvacFilter', reading)

export const getIceMaintenance = () =>
    apiGet('IceMaintenance')

export const addIceMaintenance = (reading) =>
    apiPost('IceMaintenance', reading)

export const getRinkMiscMaintenance = () =>
    apiGet('RinkMiscMaintenance')

export const addRinkMiscMaintenance = (reading) =>
    apiPost('RinkMiscMaintenance', reading)


// -------------------------
// Zamboni Maintenance
// -------------------------

export const getZambonis = () =>
    apiGet('Zamboni')

export const getMaintenanceCategory = () =>
    apiGet('MaintenanceCategory')

export const getMaintenanceChecks = () =>
    apiGet('MaintenanceChecksAndRepair')

export const getMaintenanceChecksByCategory = (categoryId) =>
    apiGet(`MaintenanceChecksByCategory/category/${categoryId}`)

export const getZamMaintenance = () =>
    apiGet('ZamMaintenance')

export const addZamMaintenance = (record) =>
    apiPost('ZamMaintenance', record)


export const getZamSchedule = () => 
    apiGet('ZamSchedule')

export const addZamSchedule = (record) =>
  apiPost('ZamSchedule', record)

export const getGasStats = () => 
    apiGet('NaturalGasStats')

export const addGasStats = (record) =>
  apiPost('NaturalGasStats', record)

export const getElectricityStat = () => 
    apiGet('ElectricityStats')

export const addElectricityStat = (record) =>
    apiPost('ElectricityStats', record)

export const getGlycolMachine = () => 
    apiGet('GlycolMachine')

export const addGlycolMachine = (record) =>
    apiPost('GlycolMachine', record)

export const loginWorker = (record) =>
  apiPost('Auth/login', record)

export const registerWorker = (record) =>
    apiPost('Auth/register', record)