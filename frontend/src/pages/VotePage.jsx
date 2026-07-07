import { useEffect, useState } from "react";
import { fetchGate, requestRing, submitBallot } from "../api/electionApi";
import { publicKeyFromPrivate, readSecretKey } from "../security/keyRing";
import { sealBallot } from "../security/ringSeal";

const contests = [
  {
    title: "Cafeteria Quality Assurance Lead",
    candidates: ["Aarav Mehta", "Riya Verma", "Kabir Shah"],
  },
  {
    title: "Head of Campus Events",
    candidates: ["Tanya Rao", "Nikhil Jain"],
  },
  {
    title: "Library Resource Coordinator",
    candidates: ["Sneha Kapoor", "Ishaan Tripathi", "Meera Sinha"],
  },
  {
    title: "Digital Infrastructure Lead",
    candidates: ["Arjun Das", "Zoya Mishra"],
  },
  {
    title: "Sports and Wellness Facilitator",
    candidates: ["Vihaan Roy", "Diya Nair"],
  },
];

export default function VotePage() {
  const [choices, setChoices] = useState({});
  const [gate, setGate] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGate()
      .then(setGate)
      .catch(() => setError("Could not load election status."));
  }, []);

  function markChoice(contest, candidate) {
    setChoices((current) => ({ ...current, [contest]: candidate }));
  }

  async function castBallot() {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (!gate?.votingOpen) {
        throw new Error("Voting is closed.");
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

  if (!gate) {
    return <div className="loading">Loading ballot...</div>;
  }

  return (
    <>
      <section className="page-header">
        <div>
          <h1>Ballot</h1>
          <p className="simple-note">
            Signed locally as {localStorage.getItem("electorName") || "registered elector"}.
          </p>
        </div>
        <span className={`badge ${gate.votingOpen ? "badge-solved" : ""}`}>
          voting {gate.votingOpen ? "open" : "closed"}
        </span>
      </section>

      {error && <div className="flash flash-error">{error}</div>}
      {notice && <div className="flash flash-success">{notice}</div>}

      {!gate.votingOpen && (
        <div className="empty">
          <h2>Voting is closed</h2>
          <p>The admin desk has not opened the ballot window.</p>
        </div>
      )}

      {gate.votingOpen && (
        <>
          {contests.map((contest) => (
            <section className="simple-panel" key={contest.title}>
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
            <p className="muted">
              The browser will request a ring, seal your choices, and send only the anonymous proof.
            </p>
            <button className="btn btn-primary" onClick={castBallot} disabled={busy}>
              {busy ? "Casting..." : "Cast ballot"}
            </button>
          </section>
        </>
      )}
    </>
  );
}
