import { Link, NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const adminToken = localStorage.getItem("adminToken");

  function closeAdminSession() {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        SecureBallot
      </Link>
      <nav className="navbar-links">
        <NavLink to="/">Claim</NavLink>
        <NavLink to="/vote">Ballot</NavLink>
        <NavLink to="/voters">Roll</NavLink>
        <NavLink to="/admin/dashboard">Admin</NavLink>
        {adminToken ? (
          <button className="link-button" onClick={closeAdminSession}>
            Logout
          </button>
        ) : (
          <NavLink to="/admin/login">Login</NavLink>
        )}
      </nav>
    </header>
  );
}
