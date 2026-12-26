import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function DynamicTable({ config, formType }) {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  console.log("DynamicTable config:", config);
  console.log("DynamicTable formType:", formType);

  //fetch records
  useEffect(() => {
    if (!config?.endpoint) {
      setLoading(false);
      setError("Table configuration is missing.");
      return;
    }

    const controller = new AbortController();

    const loadRecords = async () => {
      setLoading(true);
      setError("");
      setRecords([]);

      try {
        const response = await fetch(config.endpoint, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });

        if (!response.ok) {
          throw new Error("Failed to load records");
        }

        const data = await response.json();

        console.log("API endpoint:", config.endpoint);
        console.log("API response:", data);
        console.log("Response status:", response.status);

        setRecords(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadRecords();

    return () => controller.abort();
  }, [config?.endpoint]);

  // Navigate to existing Add form
  const handleAdd = () => {
    navigate(config.formPath);
  };

  // Navigate to existing Edit form
  const handleEdit = (record) => {
    const id = record[config.idField];

    navigate(`${config.formPath}/${encodeURIComponent(id)}`);
  };

  // Delete selected record
  const handleDelete = async (record) => {
    const id = record[config.idField];

    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      const response = await fetch(
        `${config.endpoint}/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      if (!response.ok) {
        throw new Error("Failed to delete record");
      }

      setRecords((previous) => previous.filter(
        (item) => item[config.idField] !== id
      ));
    } catch (error) {
      setError(error.message);
    }
  };

  if (!config) {
    return <p>Error: No table configuration was provided.</p>;
  }

  return (
    <div className="page">
      <div className="Page__header">
        <h2>{config.title}</h2>

        <button onClick={handleAdd}>
          + Add Record
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading records...</p>
      ) : (
        <div className="table-container">
          <table className="dynamic-table">
            <thead>
              <tr>
                {config.columns.map((column) => (
                  <th key={column.key}>
                    {column.label}
                  </th>
                ))}

                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={config.columns.length + 1}>
                    No records found.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record[config.idField]}>
                    {config.columns.map((column) => {
                      const value = record[column.key];

                      return (
                        <td key={column.key}>
                          {Array.isArray(value) ? (
                            value.length > 0 ? (
                              <ul className="table-cell-list">
                                {value.map((item, index) => (
                                  <li key={index}>{item}</li>
                                ))}
                              </ul>
                            ) : "—"
                          ) : value ?? "—"}
                        </td>
                      );
                    })}

                    <td>
                      <button
                        onClick={() => handleEdit(record)}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(record)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DynamicTable;