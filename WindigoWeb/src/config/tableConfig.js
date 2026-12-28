import { electricityStats, gasStats, zamSchedule } from "../data/api";

const tableConfigs = {
  rinkTemperature: {
    title: "Ice Rink Temperature and Humidity",
    endpoint: "/api/RinkTempHumidity",
    formPath: "/building-info/rink-temperature",
    idField: "rinkTempHumidityId",
    columns: [
      { key: "rinkTempHumidityDate", label: "Date" },
      { key: "temperature", label: "Temperature" },
      { key: "humidity", label: "Humidity" },
      { key: 'workerId', label: 'Worker ID' }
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
      { key: "iceDepth", label: "Ice Depth" },
      { key: 'workerId', label: 'Worker ID' }
    ]
  },
  iceMaintenance: {
    title: "Ice Maintenance Logs",
    endpoint: "/api/IceMaintenance",
    formPath: "/maintenance/ice",
    idField: "iceMaintenanceId",
    columns: [
      { key: 'iceMaintenanceDate', label: 'Date' },
      { key: 'edged', label: 'Edged' },
      { key: 'chipped', label: 'Chipped' },
      { key: 'crossCut', label: 'Cross Cut' },
      { key: 'handFlood', label: 'Hand Flood' },
      { key: 'notes', label: 'Notes' },
      { key: 'workerId', label: 'Worker ID' }
    ]
  },
  rinkMiscMaintenance: {
    title: "Miscellaneous Rink Maintenance",
    endpoint: '/api/RinkMiscMaintenance',
    formPath: '/maintenance/rinkMiscMaintenance',
    idField: 'rinkMiscMaintenanceId',
    columns: [
      { key: 'rinkMiscMaintenanceDate', label: 'Date' },
      { key: 'task', label: 'Task' },
      { key: 'notes', label: 'Notes' },
      { key: 'workerId', label: 'Worker ID' }
    ]
  },
  zamMaintenance: {
    title: "Zam Maintenance",
    endpoint: '/api/ZamMaintenance',
    formPath: '/maintenance/zamboni/maintenance',
    idField: 'zamMaintenanceId',
    columns: [
      { key: 'zamMaintenanceDate', label: 'Date' },
      { key: 'zamboni', label: 'Zamboni' },
      { key: 'maintenanceChecks', label: 'Maintenance Checks' },
      { key: 'bladeInventory', label: 'Blade Inventory' },
      { key: 'bladeWidth', label: 'Blade Width' },
      { key: 'notes', label: 'Notes' },
      { key: 'workerId', label: 'Worker ID' }
    ]
  },
  zamSchedule: {
    title: "Zam Schedule",
    endpoint: "/api/ZamSchedule",
    formPath: "/maintenance/zamboni/schedule",
    idField: "zamScheduleId",
    columns: [
      { key: 'zamScheduleDate', label: 'Date' },
      { key: 'zamboniName', label: 'Zamboni' },
      { key: 'notes', label: 'Notes' },
      { key: 'workerId', label: 'Worker ID' }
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
    endpoint: "/api/RinkDesHvacFilter",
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
  },
  glycolMachineForm: {
    title: "Glycol Machine",
    endpoint: "/api/GlycolMachine",
    formPath: "/building-info/glycol-machine",
    idField: "glycolMachineId",
    columns: [
      { key: "glycolMachineDate", label: "Date" },
      { key: "beforePressureReturnPsi", label: "Before Return Pressure (PSI)" },
      { key: "beforePressureOutPsi", label: "Before Out Pressure (PSI)" },
      { key: "beforeMeasureLine", label: "Before Measure Line" },
      { key: "afterPressureReturnPsi", label: "After Return Pressure (PSI)" },
      { key: "afterPressureOutPsi", label: "After Out Pressure (PSI)" },
      { key: "afterMeasureLine", label: "After Measure Line" },
      { key: "gallonsAdded", label: "Gallons Added" },
      { key: "notes", label: "Notes" },
      { key: "workerId", label: "Worker ID" }
    ]
  },
  electricityStatsForm: {
    title: "Electricity Stats",
    endpoint: "/api/ElectricityStats",
    formPath: "/billing/electricity",
    idField: "electricityStatsId",
    columns: [
      { key: "electricityBillingDate", label: "Billing Date" },
      { key: "electricityReadDate", label: "Read Date" },
      { key: "electricityBillingDays", label: "Billing Days" },
      { key: "onPeakEnergyCharges", label: "On-Peak Energy Charges ($)" },
      { key: "offPeakEnergyCharges", label: "Off-Peak Energy Charges ($)" },
      { key: "systemDemandCharges", label: "System Demand Charges ($)" },
      { key: "customerDemandCharges", label: "Customer Demand Charges ($)" },
      { key: "customerCharge", label: "Customer Charge ($)" },
      { key: "otherCharges", label: "Other Charges ($)" },
      { key: "taxCost", label: "Tax Cost ($)" },
      { key: "summaryOfOtherCharges", label: "Summary of Other Charges ($)" },
      { key: "previousBalanceAndAdjustmentsElectric", label: "Previous Balance and Adjustments ($)" },
      { key: "onPeakEnergyUsageKWh", label: "On-Peak Energy Usage (kWh)" },
      { key: "offPeakEnergyUsageKWh", label: "Off-Peak Energy Usage (kWh)" },
      { key: "systemDemandKW", label: "System Demand (kW)" },
      { key: "customerDemandKW", label: "Customer Demand (kW)" },
      { key: "electricityHeatingDegreeDays", label: "Heating Degree Days" },
      { key: "electricityCoolingDegreeDays", label: "Cooling Degree Days" },
      { key: "workerId", label: "Worker ID" }
    ]
  },
  gasStatsForm: {
    title: "Natural Gas Usage",
    endpoint: "/api/NaturalGasStats",
    formPath: "/billing/gas",
    idField: "naturalGasStatsId",
    columns: [
      { key: "naturalGasBillingDate", label: "Billing Date" },
      { key: "naturalGasReadDate", label: "Read Date" },
      { key: "naturalGasBillingDays", label: "Billing Days" },
      { key: "baseGasCost", label: "Base Gas Cost ($)" },
      { key: "purchaseGasAdjustment", label: "Purchase Gas Adjustment ($)" },
      { key: "distributionCharge", label: "Distribution Charge ($)" },
      { key: "customerCharge", label: "Customer Charge ($)" },
      { key: "otherGasCharges", label: "Other Gas Charges ($)" },
      { key: "taxCost", label: "Tax Cost ($)" },
      { key: "previousBalanceAndAdjustmentsGas", label: "Previous Balance and Adjustments ($)" },
      { key: "naturalGasUsedTherms", label: "Natural Gas Usage (Therms)" },
      { key: "gasHeatingDegreeDays", label: "Heating Degree Days" },
      { key: "gasCoolingDegreeDays", label: "Cooling Degree Days" },
      { key: "workerId", label: "Worker ID" }
    ]
  }
};

export { tableConfigs };