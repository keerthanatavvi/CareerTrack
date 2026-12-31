import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/applications";

const initialForm = {
  company: "",
  role: "",
  status: "Applied",
  appliedDate: new Date().toISOString().slice(0, 10),
  notes: ""
};

function App() {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch applications from backend
  const fetchApplications = async () => {
    try {
      const response = await axios.get(API);
      setApplications(response.data);
    } catch {
      setError("Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update application
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required.");
      return;
    }

    setSaving(true);

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, form);
        setMessage("Application updated successfully!");
      } else {
        await axios.post(API, form);
        setMessage("Application added successfully!");
      }

      setForm(initialForm);
      setEditId(null);
      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save application."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit application
  const handleEdit = (application) => {
    setEditId(application._id);

    setForm({
      company: application.company,
      role: application.role,
      status: application.status,
      appliedDate: application.appliedDate?.slice(0, 10) || "",
      notes: application.notes || ""
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete application
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this application?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await axios.delete(`${API}/${id}`);

      if (editId === id) {
        setEditId(null);
        setForm(initialForm);
      }

      setMessage("Application deleted successfully!");
      await fetchApplications();
    } catch {
      setError("Unable to delete application.");
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
  };

  // Search and filter
  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(search.toLowerCase()) ||
      app.role.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || app.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Dashboard statistics
  const statistics = [
    { label: "Total Applications", count: applications.length, color: "total" },
    ...["Applied", "Interview", "Selected", "Rejected"].map(
      (status) => ({
        label: status,
        count: applications.filter(
          (app) => app.status === status
        ).length,
        color: status.toLowerCase()
      })
    )
  ];

  return (
    <div>
      <header className="navbar">
        <div>
          <h1>CareerTrack</h1>
          <p>Your career journey, organized.</p>
        </div>
        <span className="nav-label">Job Application Tracker</span>
      </header>

      <main className="container">
        <section className="welcome">
          <h2>Application Dashboard</h2>
          <p>Manage your job and internship applications in one place.</p>
        </section>

        <section className="stats-grid">
          {statistics.map((stat) => (
            <div
              key={stat.label}
              className={`stat-card ${stat.color}`}
            >
              <p>{stat.label}</p>
              <h2>{stat.count}</h2>
            </div>
          ))}
        </section>

        {message && (
          <div className="success-message" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <section className="panel">
          <h2>
            {editId ? "Edit Application" : "Add New Application"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="company">Company Name *</label>
                <input
                  id="company"
                  name="company"
                  placeholder="Enter company name"
                  value={form.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="role">Job Role *</label>
                <input
                  id="role"
                  name="role"
                  placeholder="Enter job role"
                  value={form.role}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">Application Status</label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option>Applied</option>
                  <option>Interview</option>
                  <option>Selected</option>
                  <option>Rejected</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="appliedDate">Applied Date</label>
                <input
                  id="appliedDate"
                  type="date"
                  name="appliedDate"
                  value={form.appliedDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                placeholder="Interview details or additional information"
                value={form.notes}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="primary-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editId
                ? "Update Application"
                : "+ Add Application"}
            </button>

            {editId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="panel">
          <h2>My Applications</h2>

          <div className="filters">
            <input
              aria-label="Search applications"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              aria-label="Filter by status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Applied</option>
              <option>Interview</option>
              <option>Selected</option>
              <option>Rejected</option>
            </select>
          </div>

          {loading ? (
            <p className="empty">Loading applications...</p>
          ) : filteredApplications.length === 0 ? (
            <p className="empty">No applications found.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((app) => (
                    <tr key={app._id}>
                      <td><strong>{app.company}</strong></td>
                      <td>{app.role}</td>
                      <td>
                        <span className={`status ${app.status.toLowerCase()}`}>
                          {app.status}
                        </span>
                      </td>
                      <td>
                        {app.appliedDate?.slice(0, 10) || "-"}
                      </td>
                      <td>{app.notes || "-"}</td>
                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(app)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(app._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          CareerTrack | Built with MERN Stack
        </footer>
      </main>
    </div>
  );
}

export default App;