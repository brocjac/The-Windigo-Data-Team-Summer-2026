import { useState } from "react";
import DynamicTable from "../components/DynamicTable";
import { tableConfigs } from "../config/tableConfig";

function DataManagement() {
  const [selectedTable, setSelectedTable] = useState(
    "rinkTemperature", 
    "iceDepth", 
    "facilityHvacFilter", 
    "rinkHvacFilter",
    "glycolMachineForm",
    "iceMaintenance",
    "rinkMiscMaintenance",
    "zamMaintenance",
    "electricityStatsForm"
  );

  return (
    <div className="page">
      <h1>Data Management</h1>

      <label htmlFor="tableSelect">
        Select Table:
      </label>

      <select
        id="tableSelect"
        value={selectedTable}
        onChange={(e) => setSelectedTable(e.target.value)}
      >
        {/* Rink Readings and Maintenance */}
        <option value="rinkTemperature">
          Rink Temperature & Humidity
        </option>

        <option value="iceDepth">
          Ice Depth Readings
        </option>

        <option value="iceMaintenance">
          Ice Maintenance
        </option>

        <option value="rinkMiscMaintenance">
          Miscellaneous Rink Maintenance
        </option>

        <option value="zamMaintenance">
          Zamboni Maintenance
        </option>

        {/* Maintenance */}
        <option value="facilityHvacFilter">
          Facility HVAC Filter
        </option>

        <option value="rinkHvacFilter">
          Des Rink HVAC Filter
        </option>

        <option value="glycolMachineForm">
          Glycol Machine Readings
        </option>

        <option value="electricityStatsForm">
          Electricity Stats
        </option>

      </select>

      {tableConfigs[selectedTable] ? (
        <DynamicTable
          config={tableConfigs[selectedTable]}
          formType={selectedTable}
        />
      ) : (
        <p>No configuration exists for {selectedTable}.</p>
      )}
    </div>
  );
}

export default DataManagement;