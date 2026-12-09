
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
        <img
          src={`${import.meta.env.BASE_URL}forsa-logo.webp?v=2`}
          alt=""
          width={116}
          height={56}
          style={{
            display: "block",
            width: "116px",
            height: "56px",
            objectFit: "contain"
          }}
        />
        <span style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          overflow: "hidden",
          clipPath: "inset(50%)",
          whiteSpace: "nowrap"
        }}>
          Forsa
        </span>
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
          <Link to="/notification-settings">Nearby Deals</Link>
        </nav>
      )}

      {user && (
        <div className="header-user">
          <span>{user.businessName || user.name}</span>

          <Link
            to="/location-settings"
            className="nearby-location-shortcut"
            aria-label="Location settings"
            title="Location settings"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/>
              <circle cx="12" cy="10" r="2.5"/>
            </svg>
          </Link>

          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}

    </header>
  );
}
