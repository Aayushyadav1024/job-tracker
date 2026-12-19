import { STATUSES } from "../api/applicationApi";

export default function StatsCards({ stats }) {
  if (!stats) return null;
  return (
    <div className="stats">
      {STATUSES.map((s) => (
        <div className="stat-card" key={s}>
          <div className="stat-count">{stats[s] ?? 0}</div>
          <div className="stat-label">{s}</div>
        </div>
      ))}
    </div>
  );
}