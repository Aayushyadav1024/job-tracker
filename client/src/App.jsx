import { useCallback, useEffect, useState } from "react";
import {
  getApplications,
  getStats,
  createApplication,
  updateApplication,
  deleteApplication,
  getErrorMessage,
} from "./api/applicationApi";
import StatsCards from "./components/StatsCards";
import FilterBar from "./components/FilterBar";
import ApplicationForm from "./components/ApplicationForm";
import ApplicationList from "./components/ApplicationList";
import "./App.css";

function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: "", search: "" });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const [apps, st] = await Promise.all([getApplications(filters), getStats()]);
      setApplications(apps);
      setStats(st);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (data) => {
    if (editing) {
      await updateApplication(editing._id, data);
      setEditing(null);
    } else {
      await createApplication(data);
    }
    await load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this application?")) return;
    try {
      await deleteApplication(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateApplication(id, { status });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container">
      <h1>Job Application Tracker</h1>
      <StatsCards stats={stats} />
      <ApplicationForm
        key={editing ? editing._id : "new"}
        editing={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />
      <FilterBar filters={filters} onChange={setFilters} />
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ApplicationList
          applications={applications}
          onEdit={setEditing}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}

export default App;