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

export async function openAdminDesk(credentials) {
  const response = await api.post("/api/admin/login", credentials);
  return response.data;
}

export async function fetchGate() {
  const response = await api.get("/api/admin/status");
  return response.data;
}

export async function setGate(kind, open) {
  const response = await api.post(
    `/api/admin/gate/${kind}`,
    { open },
    { headers: adminHeaders() }
  );
  return response.data;
}

export async function fetchElectors(adminOnly = false) {
  const response = await api.get(adminOnly ? "/api/admin/electors" : "/api/registry/electors", {
    headers: adminOnly ? adminHeaders() : {},
  });
  return response.data.electors || [];
}

export async function registerElector(payload) {
  const response = await api.post("/api/admin/electors", payload, {
    headers: adminHeaders(),
  });
  return response.data.elector;
}

export async function claimElector(email) {
  const response = await api.post("/api/registry/claim", { email });
  return response.data.elector;
}

export async function bindVotingKey(email, publicKey) {
  const response = await api.post("/api/registry/key", { email, publicKey });
  return response.data.elector;
}

export async function requestRing(publicKey) {
  const response = await api.post("/api/registry/ring", { publicKey });
  return response.data.ring;
}

export async function submitBallot(payload) {
  const response = await api.post("/api/ballots/cast", payload);
  return response.data;
}

export async function fetchResults() {
  const response = await api.get("/api/admin/results", {
    headers: adminHeaders(),
  });
  return response.data.results;
}
