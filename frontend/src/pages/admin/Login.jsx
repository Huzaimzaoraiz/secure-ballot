import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { openAdminDesk } from "../../api/electionApi";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function login(event) {
    event.preventDefault();
    setError("");
    setWorking(true);

    try {
      const data = await openAdminDesk(form);
      localStorage.setItem("adminToken", data.token);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Admin login failed.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <section className="auth-box">
      <h1>Admin Login</h1>
      {error && <div className="flash flash-error">{error}</div>}
      <form onSubmit={login}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={updateField} required />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={updateField} required />
        </div>
        <button className="btn btn-primary btn-block" disabled={working}>
          {working ? "Opening desk..." : "Login"}
        </button>
      </form>
    </section>
  );
}
