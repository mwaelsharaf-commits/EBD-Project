import { NavLink } from "react-router-dom";

// Shared look of the login and register pages
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <div className="auth-brand">
        <img src="/logo.png" alt="Forsa" />
        <p>Last-Minute Deals<br />Near You</p>
      </div>

      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-tabs">
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </div>

          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>

          {children}
        </div>

        <img className="auth-photo" src="/auth-photo.jpg" alt="" />
      </div>
    </div>
  );
}