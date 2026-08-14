import { Route, Routes } from "react-router-dom";
import VotePage from "./pages/VotePage";
import Voters from "./pages/Voters";
import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import Navbar from "./components/Navbar";
import ResultsPage from "./pages/admin/ResultsPage";
import Home from "./pages/Home";
import ProtectedRoute from "./utils/ProtectedRoute";

const App = () => {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Home />} />
          <Route path="/claim" element={<Home />} />
          <Route path="/register" element={<Home mode="register" />} />
          <Route
            path="/vote"
            element={
              <ProtectedRoute>
                <VotePage />
              </ProtectedRoute>
            }
          />
          <Route path="/voters" element={<Voters />} />
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/results" element={<ResultsPage />} />
          <Route path="*" element={<div className="empty">Page not found.</div>} />
        </Routes>
      </main>
    </>
  );
};

export default App;
