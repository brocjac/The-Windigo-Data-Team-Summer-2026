const tableConfigs = {
  rinkTemperature: {
    title: "Ice Rink Temperature and Humidity",
    endpoint: "/api/RinkTempHumidity",
    formPath: "/building-info/rink-temperature",
    idField: "rinkTempHumidityId",
    columns: [
      {key: "rinkTempHumidityDate", label: "Date"},
      {key: "temperature", label: "Temperature"},
      {key: "humidity", label: "Humidity"}
    ]
  },
  iceDepth: {
    title: "Ice Depth Readings",
    endpoint: "/api/IceDepthReadings",
    formPath: "/building-info/ice-depth",
    idField: "readingId",
    columns: [
      {key: "readingDate", label: "Date"},
      {key: "zoneId", label: "Zone"},
      {key: "iceDepth", label: "Ice Depth"}
    ]
  }
};

export { tableConfigs };