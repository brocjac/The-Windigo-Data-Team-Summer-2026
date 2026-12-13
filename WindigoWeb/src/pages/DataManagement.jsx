import { useState } from "react";
import DynamicTable from "../components/DynamicTable";
import { tableConfigs } from "../config/tableConfig";

function DataManagement() {
  const [selectedTable, setSelectedTable] = useState("rinkTemperature", "iceDepth");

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
        <option value="rinkTemperature">
          Rink Temperature & Humidity
        </option>

        <option value="iceDepth">
          Ice Depth Readings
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