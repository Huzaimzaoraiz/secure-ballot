import { useEffect, useState } from "react";
import { fetchBallotSchema, fetchElection, requestRing, submitBallot } from "../api/electionApi";
import { publicKeyFromPrivate, readSecretKey } from "../security/keyRing";
import { sealBallot } from "../security/ringSeal";

export default function VotePage() {
  const [choices, setChoices] = useState({});
  const [contests, setContests] = useState([]);
  const [election, setElection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const [electionState, ballot] = await Promise.all([fetchElection(), fetchBallotSchema()]);
      setElection(electionState);
      setContests(ballot);
    }

    load().catch(() => setError("Could not load ballot."));
  }, []);

  function markChoice(contest, candidate) {
    setChoices((current) => ({ ...current, [contest]: candidate }));
  }

  async function castBallot() {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (!election?.votingOpen) {
        throw new Error("Voting is closed.");
      }

      if (!contests.length) {
        throw new Error("No ballot has been configured.");
      }

      if (Object.keys(choices).length !== contests.length) {
        throw new Error("Complete every contest before casting.");
      }

      const privateKey = await readSecretKey();

      if (!privateKey) {
        throw new Error("No local voting key found.");
      }

      const publicKey = publicKeyFromPrivate(privateKey);
      const ring = await requestRing(publicKey);
      const message = JSON.stringify(choices);
      const signature = sealBallot(message, ring, privateKey);

      await submitBallot({ message, ring, signature });
      setNotice("Ballot accepted. Your local key cannot vote again.");
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || err.message || "Ballot failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!election) {
    return <div className="loading">Loading ballot...</div>;
  }

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Ballot</h1>
          <p className="simple-note">Signed locally as {localStorage.getItem("electorName") || "registered voter"}.</p>
        </div>
        <span className={`badge ${election.votingOpen ? "badge-solved" : ""}`}>
          voting {election.votingOpen ? "open" : "closed"}
        </span>
      </section>

      {error && <div className="flash flash-error">{error}</div>}
      {notice && <div className="flash flash-success">{notice}</div>}

      {!election.votingOpen && (
        <div className="empty">
          <h2>Voting is closed</h2>
          <p>The admin has not opened the ballot window.</p>
        </div>
      )}

      {election.votingOpen && !contests.length && (
        <div className="empty">
          <h2>No ballot configured</h2>
          <p>An admin must add contests and candidates before voting can begin.</p>
        </div>
      )}

      {election.votingOpen && contests.length > 0 && (
        <>
          {contests.map((contest) => (
            <section className="simple-panel" key={contest._id || contest.title}>
              <h2>{contest.title}</h2>
              <div className="choice-list">
                {contest.candidates.map((candidate) => (
                  <label
                    className={`choice-row ${choices[contest.title] === candidate ? "selected" : ""}`}
                    key={candidate}
                  >
                    <input
                      type="radio"
                      name={contest.title}
                      checked={choices[contest.title] === candidate}
                      onChange={() => markChoice(contest.title, candidate)}
                    />
                    <span>{candidate}</span>
                  </label>
                ))}
              </div>
            </section>
          ))}

          <section className="simple-panel">
            <h2>Submit</h2>
            <p className="muted">Your browser will sign this ballot locally and send only the anonymous proof.</p>
            <button className="btn btn-primary" onClick={castBallot} disabled={busy}>
              {busy ? "Casting..." : "Cast ballot"}
            </button>
          </section>
        </>
      )}
    </>
  );
}
