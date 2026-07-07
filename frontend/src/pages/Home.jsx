import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { bindVotingKey, claimElector, fetchGate } from "../api/electionApi";
import { createVotingKeys, readSecretKey, saveSecretKey } from "../security/keyRing";

export default function Home() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(localStorage.getItem("electorEmail") || "");
  const [gate, setGateState] = useState(null);
  const [hasKey, setHasKey] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    async function boot() {
      const [gateState, privateKey] = await Promise.all([fetchGate(), readSecretKey()]);
      setGateState(gateState);
      setHasKey(Boolean(privateKey));
    }

    boot().catch(() => setError("Could not contact the election server."));
  }, []);

  async function claimAccess(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setWorking(true);

    try {
      if (!gate?.registrationOpen) {
        throw new Error("Registration is closed by the election desk.");
      }

      const elector = await claimElector(email);

      if (elector.publicKey) {
        throw new Error("This elector already has a voting key. Use the same browser used during claim.");
      }

      const keys = createVotingKeys();
      await saveSecretKey(keys.privateKey);
      await bindVotingKey(elector.email, keys.publicKey);

      localStorage.setItem("electorEmail", elector.email);
      localStorage.setItem("electorName", elector.displayName);
      localStorage.setItem("keyCreatedAt", String(Date.now()));

      setHasKey(true);
      setMessage("Voter key created. This browser is now ready to cast the ballot.");
      setTimeout(() => navigate("/vote"), 700);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Claim failed.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Election Access</h1>
          <p className="simple-note">
            Admins add voters to the roll. Voters claim their local signing key from this page.
          </p>
        </div>
        <Link className="btn btn-secondary" to="/voters">
          View roll
        </Link>
      </section>

      <div className="grid-two">
        <section className="simple-panel">
          <h2>Claim voter key</h2>
          {error && <div className="flash flash-error">{error}</div>}
          {message && <div className="flash flash-success">{message}</div>}
          {hasKey && (
            <div className="flash flash-success">
              Local key found for {localStorage.getItem("electorName") || "this browser"}.
            </div>
          )}
          <form onSubmit={claimAccess}>
            <div className="form-group">
              <label htmlFor="email">Registered email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="student@example.com"
                required
              />
            </div>
            <button className="btn btn-primary btn-block" disabled={working || !gate?.registrationOpen}>
              {working ? "Creating key..." : "Claim this browser"}
            </button>
          </form>
        </section>

        <section className="simple-panel">
          <h2>Election desk status</h2>
          {!gate ? (
            <p className="muted">Loading status...</p>
          ) : (
            <div className="status-list">
              <StatusLine label="Registration" active={gate.registrationOpen} />
              <StatusLine label="Voting" active={gate.votingOpen} />
            </div>
          )}
          <p className="muted">
            The private signing key is kept in this browser. The server only stores the public key and the anonymous ballot.
          </p>
          <div className="page-actions">
            <Link className="btn" to="/vote">
              Open ballot
            </Link>
            <Link className="btn" to="/admin/login">
              Admin login
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

function StatusLine({ label, active }) {
  return (
    <div className="status-line">
      <span className={`status-dot ${active ? "running" : "stopped"}`} />
      <span>{label}</span>
      <strong>{active ? "open" : "closed"}</strong>
    </div>
  );
}
