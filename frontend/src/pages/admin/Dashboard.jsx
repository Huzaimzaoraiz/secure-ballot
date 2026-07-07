import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchElectors, fetchGate, registerElector, setGate } from "../../api/electionApi";

export default function AdminDashboard() {
  const [gate, setGateState] = useState(null);
  const [electors, setElectors] = useState([]);
  const [form, setForm] = useState({ displayName: "", email: "" });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  useEffect(() => {
    if (!token) return;
    refreshDesk();
  }, [token]);

  async function refreshDesk() {
    try {
      const [gateState, roll] = await Promise.all([fetchGate(), fetchElectors(true)]);
      setGateState(gateState);
      setElectors(roll);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load admin desk.");
    }
  }

  async function changeGate(kind, open) {
    setError("");
    setNotice("");

    try {
      await setGate(kind, open);
      await refreshDesk();
      setNotice(`${kind === "registration" ? "Registration" : "Voting"} is now ${open ? "open" : "closed"}.`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update gate.");
    }
  }

  async function addElector(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await registerElector(form);
      setForm({ displayName: "", email: "" });
      await refreshDesk();
      setNotice("Elector added to the roll.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not add elector.");
    }
  }

  if (!token) {
    return (
      <div className="empty">
        <h2>Admin session required</h2>
        <Link className="btn btn-primary" to="/admin/login">
          Login
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Election Desk</h1>
          <p className="simple-note">Manage phases and register voters.</p>
        </div>
        <Link className="btn" to="/admin/results">
          Results
        </Link>
      </section>

      {error && <div className="flash flash-error">{error}</div>}
      {notice && <div className="flash flash-success">{notice}</div>}

      <div className="grid-two">
        <section className="simple-panel">
          <h2>Phase controls</h2>
          {!gate ? (
            <p className="muted">Loading...</p>
          ) : (
            <div className="phase-controls">
              <PhaseToggle
                label="Registration"
                open={gate.registrationOpen}
                onOpen={() => changeGate("registration", true)}
                onClose={() => changeGate("registration", false)}
              />
              <PhaseToggle
                label="Voting"
                open={gate.votingOpen}
                onOpen={() => changeGate("voting", true)}
                onClose={() => changeGate("voting", false)}
              />
            </div>
          )}
        </section>

        <section className="simple-panel">
          <h2>Add elector</h2>
          <form onSubmit={addElector}>
            <div className="form-group">
              <label htmlFor="displayName">Name</label>
              <input
                id="displayName"
                value={form.displayName}
                onChange={(event) => setForm({ ...form, displayName: event.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </div>
            <button className="btn btn-primary">Register elector</button>
          </form>
        </section>
      </div>

      <section className="simple-panel">
        <h2>Roll summary</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {electors.map((elector) => (
                <tr key={elector._id || elector.email}>
                  <td>{elector.displayName}</td>
                  <td>{elector.email}</td>
                  <td>{elector.publicKey ? "key bound" : "waiting"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function PhaseToggle({ label, open, onOpen, onClose }) {
  return (
    <div className="phase-row">
      <div>
        <strong>{label}</strong>
        <span className={`badge ${open ? "badge-solved" : ""}`}>{open ? "open" : "closed"}</span>
      </div>
      <div className="page-actions">
        <button className="btn btn-primary" disabled={open} onClick={onOpen}>
          Open
        </button>
        <button className="btn btn-danger" disabled={!open} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
