import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL;

const api = axios.create({
  baseURL: BASE_URL,
});

export function adminHeaders() {
  return {
    Authorization: `Bearer ${localStorage.getItem("adminToken") || ""}`,
  };
}

export function voterHeaders() {
  return {
    Authorization: `Bearer ${localStorage.getItem("voterToken") || ""}`,
  };
}

export async function openAdminDesk(credentials) {
  const response = await api.post("/api/auth/admin/login", credentials);
  return response.data;
}

export async function fetchElection() {
  const response = await api.get("/api/election");
  return response.data;
}

export async function setElectionPhase(kind, open) {
  const field = kind === "registration" ? "registrationOpen" : "votingOpen";
  const response = await api.patch("/api/election", { [field]: open }, { headers: adminHeaders() });
  return response.data;
}

export async function fetchElectors(adminOnly = false) {
  const response = await api.get(adminOnly ? "/api/admin/voters" : "/api/voters", {
    headers: adminOnly ? adminHeaders() : {},
  });
  return response.data.electors || [];
}

export async function registerVoter(payload) {
  const response = await api.post("/api/voters", payload);
  return response.data.elector;
}

export async function loginVoter(payload) {
  const response = await api.post("/api/auth/voters/login", payload);
  return response.data;
}

export async function approveVoter(id) {
  const response = await api.patch(`/api/voters/${id}/approval`, { approved: true }, {
    headers: adminHeaders(),
  });
  return response.data.elector;
}

export async function bindVotingKey(publicKey) {
  const response = await api.put("/api/voters/me/key", { publicKey }, {
    headers: voterHeaders(),
  });
  return response.data.elector;
}

export async function requestRing(publicKey) {
  const response = await api.post("/api/rings", { publicKey });
  return response.data.ring;
}

export async function submitBallot(payload) {
  const response = await api.post("/api/ballots", payload);
  return response.data;
}

export async function fetchBallotSchema() {
  const response = await api.get("/api/ballots/schema");
  return response.data.contests || [];
}

export async function fetchAdminContests() {
  const response = await api.get("/api/contests", {
    headers: adminHeaders(),
  });
  return response.data.contests || [];
}

export async function addContest(payload) {
  const response = await api.post("/api/contests", payload, {
    headers: adminHeaders(),
  });
  return response.data.contest;
}

export async function removeContest(id) {
  const response = await api.delete(`/api/contests/${id}`, {
    headers: adminHeaders(),
  });
  return response.data;
}

export async function fetchResults() {
  const response = await api.get("/api/results", {
    headers: adminHeaders(),
  });
  return response.data.results;
}
