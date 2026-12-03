
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="header">

      <Link to="/" className="logo" id="project-name">
        Forsa
      </Link>

      {user?.role === "business" && (
        <nav className="header-links">
          <Link to="/publish-slot">Publish Slot</Link>
          <Link to="/business-slots">My Slots</Link>
        </nav>
      )}

        {user?.role === "customer" && (
          <nav className="header-links">
            <Link to="/deals">Deals</Link>
            <Link to="/my-bookings">My Bookings</Link>
        </nav>
      )}

      {user && (
        <div className="header-user">
          <span>{user.businessName || user.name}</span>

          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}

    </header>
  );
}