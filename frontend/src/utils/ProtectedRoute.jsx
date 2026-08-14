import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { readSecretKey } from "../security/keyRing";

export default function ProtectedRoute({ children }) {
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    async function inspectKey() {
      const privateKey = await readSecretKey();
      const token = localStorage.getItem("voterToken");
      const createdAt = Number(localStorage.getItem("keyCreatedAt") || "0");
      const expired = createdAt && Date.now() - createdAt > 12 * 60 * 60 * 1000;

      setAllowed(Boolean(token) && Boolean(privateKey) && !expired);
      setReady(true);
    }

    inspectKey();
  }, []);

  if (!ready) {
    return <div className="loading">Checking local voting key...</div>;
  }

  if (!allowed) {
    return (
      <div className="empty">
        <h2>No local voting key</h2>
        <p>Login as an approved voter before opening the ballot.</p>
        <Link className="btn btn-primary" to="/claim">
          Voter login
        </Link>
      </div>
    );
  }

  return children;
}
