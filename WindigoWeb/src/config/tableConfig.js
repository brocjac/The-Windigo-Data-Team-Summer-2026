const tableConfigs = {
  rinkTemperature: {
    title: "Ice Rink Temperature and Humidity",
    endpoint: "/api/RinkTempHumidity",
    formPath: "/building-info/rink-temperature",
    idField: "rinkTempHumidityId",
    columns: [
      { key: "rinkTempHumidityDate", label: "Date" },
      { key: "temperature", label: "Temperature" },
      { key: "humidity", label: "Humidity" }
    ]
  },
  iceDepth: {
    title: "Ice Depth Readings",
    endpoint: "/api/IceDepthReadings",
    formPath: "/building-info/ice-depth",
    idField: "readingId",
    columns: [
      { key: "readingDate", label: "Date" },
      { key: "zoneId", label: "Zone" },
      { key: "iceDepth", label: "Ice Depth" }
    ]
  },
  facilityHvacFilter: {
    title: "Facility HVAC Filter Replacements",
    endpoint: "/api/FacilityHvacFilter",
    formPath: "/maintenance/hvac/facility-filter",
    idField: "facilityHvacFilterId",
    columns: [
      { key: "facilityChangeDate", label: "Date" },
      { key: "_20x25Changed", label: "20x25 Changed" },
      { key: "_20x25Inventory", label: "20x25 Inventory" },
      { key: "_20x20Changed", label: "20x20 Changed" },
      { key: "_20x20Inventory", label: "20x20 Inventory" },
      { key: "_16x22Changed", label: "16x22 Changed" },
      { key: "_16x22Inventory", label: "16x22 Inventory" },
      { key: "notes", label: "Notes" },
      { key: "workerId", label: "Worker ID" }
    ]
  },
  rinkHvacFilter: {
    title: "Des Rink HVAC Filter Replacements",
    endpoint: "/api/rinkDesHvacFilter",
    formPath: "/maintenance/hvac/rink-filter",
    idField: "rinkHvacFilterId",
    columns: [
      { key: "rinkChangeDate", label: "Date" },
      { key: "_24x24Changed", label: "24x24 Changed" },
      { key: "_24x24Inventory", label: "24x24 Inventory" },
      { key: "_20x20Changed", label: "20x20 Changed" },
      { key: "_20x20Inventory", label: "20x20 Inventory" },
      { key: "_18x24Changed", label: "18x24 Changed" },
      { key: "_18x24Inventory", label: "18x24 Inventory" },
      { key: "notes", label: "Notes" },
      { key: "workerId", label: "Worker ID" }
    ]
  }
};

export { tableConfigs };