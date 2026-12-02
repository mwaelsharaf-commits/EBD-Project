import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// The menu on the left of the business pages.
// NavLink adds the class "active" to the link of the page you are on.
export default function BusinessSidebar() {
  const { user } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-icon">
          {/* A small shop icon */}
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#b5543a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 9l1.5-5h15L21 9" />
            <path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" />
            <path d="M5 13v7h14v-7" />
            <path d="M10 20v-4h4v4" />
          </svg>
        </div>
        <p className="sidebar-name">{user.businessName || user.name}</p>
        <p className="sidebar-role">Business Account</p>
      </div>

      <nav className="sidebar-links">
        <NavLink to="/publish-slot">+ Publish Slot</NavLink>
        <NavLink to="/business-slots">My Slots</NavLink>
        <NavLink to="/business-bookings">Bookings</NavLink>
      </nav>
    </aside>
  );
}