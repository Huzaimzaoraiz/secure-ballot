import { useEffect, useMemo, useState } from "react";
import { fetchElectors } from "../api/electionApi";

export default function Voters() {
  const [electors, setElectors] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchElectors()
      .then(setElectors)
      .catch(() => setError("Could not load the voter roll."));
  }, []);

  const visibleElectors = useMemo(() => {
    const needle = query.toLowerCase();
    return electors.filter((elector) => {
      return (
        elector.displayName?.toLowerCase().includes(needle) ||
        elector.email?.toLowerCase().includes(needle) ||
        elector.publicKey?.toLowerCase().includes(needle)
      );
    });
  }, [electors, query]);

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Voter Roll</h1>
          <p className="simple-note">Public election roll and key binding status.</p>
        </div>
      </section>

      <section className="simple-panel">
        {error && <div className="flash flash-error">{error}</div>}
        <div className="form-group">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="name, email, or public key"
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Key status</th>
              </tr>
            </thead>
            <tbody>
              {visibleElectors.map((elector) => (
                <tr key={elector._id || elector.email}>
                  <td>{elector.displayName}</td>
                  <td>{elector.email}</td>
                  <td>
                    <span className={`badge ${elector.publicKey ? "badge-solved" : ""}`}>
                      {elector.publicKey ? "key bound" : "not claimed"}
                    </span>
                  </td>
                </tr>
              ))}
              {!visibleElectors.length && (
                <tr>
                  <td colSpan="3" className="loading">
                    No electors found.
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
