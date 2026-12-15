import SlotPhoto from "../components/SlotPhoto";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Flame } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Countdown from "../components/Countdown";
import { getDeals } from "../bookingsApi";
import "./deals.css";

// Shows a date like "Fri, Dec 4, 6:00 PM"
function formatDate(value) {
  return new Date(value).toLocaleString("en-US", {
    weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function Deals() {
  const { user } = useAuth();
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the deals from the API when the page opens
  useEffect(() => {
    getDeals()
      .then((data) => setDeals(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Only customer accounts may see this page
  if (user.role !== "customer") {
    return <p className="page">Only customer accounts can book deals.</p>;
  }

  return (
    <main className="deals-page">
      <h1 className="deals-title">Today's Deals</h1>
      <p className="deals-subtitle">Book empty slots at a discount before they start</p>

      {error && <p className="deals-error">{error}</p>}
      {loading && <p className="deals-empty">Loading deals...</p>}
      {!loading && deals.length === 0 && (
        <p className="deals-empty">No deals right now. Check back soon!</p>
      )}

      <div className="deals-grid">
        {deals.map((deal) => (
          <article key={deal._id} className="deal-card">
            <SlotPhoto slot={deal} />
            <span className="deal-category">{deal.category}</span>
            <h3>{deal.serviceName}</h3>

            <p className="deal-info"><CalendarDays size={15} /> {formatDate(deal.startTime)}</p>
            <p className="deal-info deal-spots"><Flame size={15} /> {deal.spotsLeft} spots left</p>
            <Countdown startTime={deal.startTime} />

            <div className="deal-bottom">
              <div className="deal-prices">
                <del>EGP {deal.originalPrice}</del>
                <strong>EGP {deal.dealPrice}</strong>
              </div>
              <Link to={`/deals/${deal._id}`} className="deal-button">View deal</Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}