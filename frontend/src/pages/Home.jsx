import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { bindVotingKey, fetchElection, loginVoter, registerVoter } from "../api/electionApi";
import { createVotingKeys, publicKeyFromPrivate, readSecretKey, saveSecretKey } from "../security/keyRing";

const PRIVATE_KEY_PATTERN = /^[0-9a-f]{64}$/i;

export default function Home({ mode = "login" }) {
  const navigate = useNavigate();
  const [registerForm, setRegisterForm] = useState({ displayName: "", email: "", password: "" });
  const [loginForm, setLoginForm] = useState({ email: localStorage.getItem("electorEmail") || "", password: "" });
  const [election, setElectionState] = useState(null);
  const [hasKey, setHasKey] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    async function boot() {
      const [electionState, privateKey] = await Promise.all([fetchElection(), readSecretKey()]);
      setElectionState(electionState);
      setHasKey(Boolean(privateKey));
    }

    boot().catch(() => setError("Could not contact the election server."));
  }, []);

  async function submitRegistration(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setWorking(true);

    try {
      if (!election?.registrationOpen) {
        throw new Error("Registration is closed.");
      }

      await registerVoter(registerForm);
      setRegisterForm({ displayName: "", email: "", password: "" });
      setMessage("Registration submitted. Wait for admin approval before logging in.");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Registration failed.");
    } finally {
      setWorking(false);
    }
  }

  function normalizePrivateKey(value) {
    const privateKey = String(value || "").trim().toLowerCase();

    if (!PRIVATE_KEY_PATTERN.test(privateKey)) {
      throw new Error("Choose a valid SecureBallot key file.");
    }

    publicKeyFromPrivate(privateKey);
    return privateKey;
  }

  function keyFilePrivateKey(text) {
    try {
      const payload = JSON.parse(text);
      return payload.privateKey;
    } catch {
      return text;
    }
  }

  async function downloadKey() {
    setError("");
    setMessage("");

    try {
      const privateKey = await readSecretKey();

      if (!privateKey) {
        throw new Error("No voting key is saved in this browser.");
      }

      const payload = {
        type: "secureballot-voting-key",
        version: 1,
        email: localStorage.getItem("electorEmail") || loginForm.email || "",
        privateKey,
        publicKey: publicKeyFromPrivate(privateKey),
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "secureballot-key.json";
      link.click();
      URL.revokeObjectURL(url);
      setMessage("Voting key downloaded.");
    } catch (err) {
      setError(err.message || "Could not download the key.");
    }
  }

  async function uploadKey(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setError("");
    setMessage("");

    try {
      const text = await file.text();
      const privateKey = normalizePrivateKey(keyFilePrivateKey(text));
      const publicKey = publicKeyFromPrivate(privateKey);
      const accountPublicKey = localStorage.getItem("electorPublicKey");

      if (accountPublicKey && publicKey !== accountPublicKey) {
        throw new Error("That key file does not match the logged-in voter.");
      }

      await saveSecretKey(privateKey);
      localStorage.setItem("keyCreatedAt", String(Date.now()));
      setHasKey(true);
      setMessage("Voting key uploaded to this browser.");
    } catch (err) {
      setError(err.message || "Could not upload the key file.");
    }
  }

  async function submitLogin(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setWorking(true);

    try {
      const data = await loginVoter(loginForm);
      localStorage.setItem("voterToken", data.token);
      localStorage.setItem("electorEmail", data.elector.email);
      localStorage.setItem("electorName", data.elector.displayName);
      localStorage.setItem("electorPublicKey", data.elector.publicKey || "");

      let privateKey = await readSecretKey();

      if (!data.elector.publicKey) {
        if (!privateKey) {
          const keys = createVotingKeys();
          privateKey = keys.privateKey;
          await saveSecretKey(privateKey);
          localStorage.setItem("keyCreatedAt", String(Date.now()));
        }

        const publicKey = publicKeyFromPrivate(privateKey);
        await bindVotingKey(publicKey);
        localStorage.setItem("electorPublicKey", publicKey);
      } else if (!privateKey) {
        setHasKey(false);
        setMessage("Login successful. Upload your voting key file before opening the ballot.");
        return;
      } else if (publicKeyFromPrivate(privateKey) !== data.elector.publicKey) {
        throw new Error("The saved key does not match this voter. Upload the correct key file.");
      }

      setHasKey(true);
      setMessage("Login successful. This browser is ready for voting.");
      setTimeout(() => navigate("/vote"), 500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed.");
    } finally {
      setWorking(false);
    }
  }

  if (mode === "register") {
    return (
      <section className="auth-box">
        <h1>Register</h1>
        <p className="simple-note">Create a voter account. An admin must approve it before you can vote.</p>

        {error && <div className="flash flash-error">{error}</div>}
        {message && <div className="flash flash-success">{message}</div>}

        <form onSubmit={submitRegistration}>
          <div className="form-group">
            <label htmlFor="displayName">Name</label>
            <input
              id="displayName"
              value={registerForm.displayName}
              onChange={(event) => setRegisterForm({ ...registerForm, displayName: event.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="registerEmail">Email</label>
            <input
              id="registerEmail"
              type="email"
              value={registerForm.email}
              onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="registerPassword">Password</label>
            <input
              id="registerPassword"
              type="password"
              value={registerForm.password}
              onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })}
              required
              minLength={8}
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={working || !election?.registrationOpen}>
            {working ? "Please wait..." : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="auth-box">
      <h1>Voter Login</h1>
      <p className="simple-note">Login with your approved voter account.</p>

      {error && <div className="flash flash-error">{error}</div>}
      {message && <div className="flash flash-success">{message}</div>}
      {hasKey && <div className="flash flash-success">Local voting key found for this browser.</div>}

      <form onSubmit={submitLogin}>
        <div className="form-group">
          <label htmlFor="loginEmail">Email</label>
          <input
            id="loginEmail"
            type="email"
            value={loginForm.email}
            onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="loginPassword">Password</label>
          <input
            id="loginPassword"
            type="password"
            value={loginForm.password}
            onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
            required
          />
        </div>
        <button className="btn btn-primary btn-block" disabled={working}>
          {working ? "Please wait..." : "Login"}
        </button>
      </form>

      <div className="key-actions">
        <button className="btn" type="button" onClick={downloadKey} disabled={!hasKey}>
          Download key
        </button>
        <label className="btn">
          Upload key
          <input type="file" accept=".json,.key,.txt,application/json,text/plain" onChange={uploadKey} hidden />
        </label>
      </div>

      <div className="status-list access-status">
        <StatusLine label="Registration" active={election?.registrationOpen} />
        <StatusLine label="Voting" active={election?.votingOpen} />
      </div>

      <p className="auth-switch">
        New voter? <Link to="/register">Register</Link>
      </p>
    </section>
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
