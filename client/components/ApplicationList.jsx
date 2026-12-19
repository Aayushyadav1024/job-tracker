import { STATUSES } from "../api/applicationApi";

export default function ApplicationList({ applications, onEdit, onDelete, onStatusChange }) {
  if (applications.length === 0) {
    return <p className="empty">No applications found. Add your first one above.</p>;
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Role</th>
            <th>Status</th>
            <th>Applied</th>
            <th>Link</th>
            <th>Notes</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((a) => (
            <tr key={a._id}>
              <td>{a.company}</td>
              <td>{a.role}</td>
              <td>
                <select value={a.status} onChange={(e) => onStatusChange(a._id, e.target.value)}>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>
              <td>{new Date(a.appliedDate).toLocaleDateString()}</td>
              <td>
                {a.jobLink ? (
                  <a href={a.jobLink} target="_blank" rel="noreferrer">
                    Open
                  </a>
                ) : (
                  "-"
                )}
              </td>
              <td>{a.notes || "-"}</td>
              <td className="row-actions">
                <button className="secondary" onClick={() => onEdit(a)}>Edit</button>
                <button className="danger" onClick={() => onDelete(a._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}