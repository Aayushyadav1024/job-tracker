import { useState } from "react";
import { STATUSES, getErrorMessage } from "../api/applicationApi";

const emptyForm = {
  company: "",
  role: "",
  status: "Applied",
  appliedDate: "",
  jobLink: "",
  notes: "",
};

export default function ApplicationForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(
    editing
      ? {
          company: editing.company,
          role: editing.role,
          status: editing.status,
          appliedDate: editing.appliedDate ? editing.appliedDate.slice(0, 10) : "",
          jobLink: editing.jobLink || "",
          notes: editing.notes || "",
        }
      : emptyForm
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = { ...form };
      if (!payload.appliedDate) delete payload.appliedDate;
      await onSave(payload);
      if (!editing) setForm(emptyForm);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{editing ? "Edit application" : "Add application"}</h2>
      {error && <p className="error">{error}</p>}
      <div className="form-grid">
        <input name="company" placeholder="Company *" value={form.company} onChange={handleChange} />
        <input name="role" placeholder="Role *" value={form.role} onChange={handleChange} />
        <select name="status" value={form.status} onChange={handleChange}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input type="date" name="appliedDate" value={form.appliedDate} onChange={handleChange} />
        <input name="jobLink" placeholder="Job link (https://...)" value={form.jobLink} onChange={handleChange} />
        <input name="notes" placeholder="Notes (max 500 chars)" value={form.notes} onChange={handleChange} />
      </div>
      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Update" : "Add"}
        </button>
        {editing && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}