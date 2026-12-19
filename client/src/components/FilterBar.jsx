import { STATUSES } from "../api/applicationApi";

export default function FilterBar({ filters, onChange }) {
  return (
    <div className="filter-bar">
      <input
        placeholder="Search company or role..."
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
      />
      <select
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </div>
  );
}