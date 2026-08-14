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
        <NavLink to="/login">Login</NavLink>
        <NavLink to="/register">Register</NavLink>
        <NavLink to="/vote">Ballot</NavLink>
        <NavLink to="/voters">Roll</NavLink>
        {adminToken ? (
          <>
            <NavLink to="/admin/dashboard">Admin</NavLink>
            <button className="link-button" onClick={closeAdminSession}>
              Logout
            </button>
          </>
        ) : (
          <NavLink to="/admin/login">Admin Login</NavLink>
        )}
      </nav>
    </header>
  );
}
