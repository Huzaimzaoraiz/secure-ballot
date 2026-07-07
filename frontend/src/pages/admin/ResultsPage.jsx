import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchResults } from "../../api/electionApi";

export default function ResultsPage() {
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchResults()
      .then(setResults)
      .catch(() => setError("Could not load results."));
  }, []);

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Results</h1>
          <p className="simple-note">Counts are built from accepted anonymous ballots.</p>
        </div>
        <Link className="btn" to="/admin/dashboard">
          Back to desk
        </Link>
      </section>

      {error && <div className="flash flash-error">{error}</div>}
      {!results && !error && <div className="loading">Counting ballots...</div>}

      {results && Object.keys(results).length === 0 && (
        <div className="empty">No ballots have been counted yet.</div>
      )}

      {results &&
        Object.entries(results).map(([contest, candidates]) => {
          const total = Object.values(candidates).reduce((sum, count) => sum + count, 0);
          const sorted = Object.entries(candidates).sort((a, b) => b[1] - a[1]);

          return (
            <section className="simple-panel" key={contest}>
              <h2>{contest}</h2>
              <div className="result-list">
                {sorted.map(([candidate, count]) => {
                  const percent = total ? Math.round((count / total) * 100) : 0;
                  return (
                    <div className="result-row" key={candidate}>
                      <div>
                        <strong>{candidate}</strong>
                        <span>{count} votes</span>
                      </div>
                      <div className="meter">
                        <span style={{ width: `${percent}%` }} />
                      </div>
                      <code>{percent}%</code>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
    </>
  );
}
