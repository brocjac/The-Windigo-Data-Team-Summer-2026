import { useState } from "react";
import DynamicTable from "../components/DynamicTable";
import { tableConfigs } from "../config/tableConfig";

function DataManagement() {
  const [selectedTable, setSelectedTable] = useState("rinkTemperature");

  const config = tableConfigs[selectedTable];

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
        {Object.entries(tableConfigs).map(([key, config]) => (
          <option key={key} value={key}>
            {config.title}
          </option>
        ))}
      </select>

      {config ? (
        <DynamicTable
          config={config}
          formType={selectedTable}
        />
      ) : (
        <p>No configuration exists for {selectedTable}.</p>
      )}
    </div>
  );
}

export default DataManagement;