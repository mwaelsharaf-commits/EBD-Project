import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// After login, everyone lands on "/"
export default function Home() {
  const { user } = useAuth();

  // Businesses go straight to their slots
  if (user.role === "business") {
    return <Navigate to="/business-slots" />;
  }

  // Customers: the deals list will come here 
  return (
    <main className="page">
      <h1>Deals</h1>
    </main>
  );
}