import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  addContest,
  approveVoter,
  fetchAdminContests,
  fetchElectors,
  fetchElection,
  removeContest,
  setElectionPhase,
} from "../../api/electionApi";

export default function AdminDashboard() {
  const [election, setElectionState] = useState(null);
  const [electors, setElectors] = useState([]);
  const [contests, setContests] = useState([]);
  const [contestForm, setContestForm] = useState({ title: "", candidates: "" });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  useEffect(() => {
    if (!token) return;
    refreshDesk();
  }, [token]);

  async function refreshDesk() {
    try {
      const [electionState, roll, ballot] = await Promise.all([
        fetchElection(),
        fetchElectors(true),
        fetchAdminContests(),
      ]);
      setElectionState(electionState);
      setElectors(roll);
      setContests(ballot);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load admin panel.");
    }
  }

  async function changeGate(kind, open) {
    setError("");
    setNotice("");

    try {
      await setElectionPhase(kind, open);
      await refreshDesk();
      setNotice(`${kind === "registration" ? "Registration" : "Voting"} is now ${open ? "open" : "closed"}.`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update election.");
    }
  }

  async function approve(id) {
    setError("");
    setNotice("");

    try {
      await approveVoter(id);
      await refreshDesk();
      setNotice("Voter approved.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not approve voter.");
    }
  }

  async function createContest(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      const candidates = contestForm.candidates
        .split("\n")
        .map((name) => name.trim())
        .filter(Boolean);

      await addContest({ title: contestForm.title, candidates });
      setContestForm({ title: "", candidates: "" });
      await refreshDesk();
      setNotice("Contest added.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not add contest.");
    }
  }

  async function deleteContest(id) {
    setError("");
    setNotice("");

    try {
      await removeContest(id);
      await refreshDesk();
      setNotice("Contest removed.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not remove contest.");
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
          <h1>Admin Panel</h1>
          <p className="simple-note">Approve voters, build the ballot, and control election phases.</p>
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
          <div className="phase-controls">
            <PhaseToggle
              label="Registration"
              open={election?.registrationOpen}
              loading={!election}
              onOpen={() => changeGate("registration", true)}
              onClose={() => changeGate("registration", false)}
            />
            <PhaseToggle
              label="Voting"
              open={election?.votingOpen}
              loading={!election}
              onOpen={() => changeGate("voting", true)}
              onClose={() => changeGate("voting", false)}
            />
          </div>
        </section>

        <section className="simple-panel">
          <h2>Add contest</h2>
          <form onSubmit={createContest}>
            <div className="form-group">
              <label htmlFor="contestTitle">Contest title</label>
              <input
                id="contestTitle"
                value={contestForm.title}
                onChange={(event) => setContestForm({ ...contestForm, title: event.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="candidates">Candidates, one per line</label>
              <textarea
                id="candidates"
                value={contestForm.candidates}
                onChange={(event) => setContestForm({ ...contestForm, candidates: event.target.value })}
                required
              />
            </div>
            <button className="btn btn-primary">Add contest</button>
          </form>
        </section>
      </div>

      <section className="simple-panel">
        <h2>Voter approvals</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Approval</th>
                <th>Key</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {electors.map((elector) => (
                <tr key={elector._id || elector.email}>
                  <td>{elector.displayName}</td>
                  <td>{elector.email}</td>
                  <td>{elector.approved ? "approved" : "pending"}</td>
                  <td>{elector.publicKey ? "bound" : "not bound"}</td>
                  <td>
                    <button className="btn" disabled={elector.approved} onClick={() => approve(elector._id)}>
                      Approve
                    </button>
                  </td>
                </tr>
              ))}
              {!electors.length && (
                <tr>
                  <td colSpan="5" className="loading">
                    No voters yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="simple-panel">
        <h2>Ballot setup</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Contest</th>
                <th>Candidates</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {contests.map((contest) => (
                <tr key={contest._id}>
                  <td>{contest.title}</td>
                  <td>{contest.candidates.join(", ")}</td>
                  <td>
                    <button className="btn btn-danger" onClick={() => deleteContest(contest._id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {!contests.length && (
                <tr>
                  <td colSpan="3" className="loading">
                    No contests configured.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function PhaseToggle({ label, open, loading, onOpen, onClose }) {
  const isOpen = Boolean(open);

  return (
    <div className="phase-row">
      <div>
        <strong>{label}</strong>
        <span className={`badge ${isOpen ? "badge-solved" : ""}`}>
          {loading ? "checking" : isOpen ? "open" : "closed"}
        </span>
      </div>
      <div className="page-actions">
        <button className="btn btn-primary" disabled={loading || isOpen} onClick={onOpen}>
          Start {label.toLowerCase()}
        </button>
        <button className="btn btn-danger" disabled={loading || !isOpen} onClick={onClose}>
          Stop {label.toLowerCase()}
        </button>
      </div>
    </div>
  );
}
