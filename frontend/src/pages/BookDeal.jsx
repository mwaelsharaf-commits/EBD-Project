import SlotPhoto from "../components/SlotPhoto";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, Clock3, Flame } from "lucide-react";
import Countdown from "../components/Countdown";
import { getDeal, bookSlot } from "../bookingsApi";
import "./deals.css";

// Shows a date like "Fri, Dec 4, 6:00 PM"
function formatDate(value) {
  return new Date(value).toLocaleString("en-US", {
    weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function BookDeal() {
  const { id } = useParams(); // the deal's id, from the address /deals/:id
  const navigate = useNavigate();

  const [deal, setDeal] = useState(null);
  const [spots, setSpots] = useState(1);
  const [error, setError] = useState("");

  // Load this one deal when the page opens
  useEffect(() => {
    getDeal(id)
      .then((data) => setDeal(data))
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleSubmit(event) {
    // Stop the browser from reloading the page
    event.preventDefault();
    setError("");

    // Check here too, so the customer sees the error at once
    if (Number(spots) > deal.spotsLeft) {
      setError(`Only ${deal.spotsLeft} spots left.`);
      return;
    }

    try {
      // Send the booking to the API
      await bookSlot(deal._id, Number(spots));
      // Booked: go to My bookings, where the new booking now appears
      navigate("/my-bookings");
    } catch (err) {
      // The API said no: show why
      setError(err.message);
    }
  }

  // While the deal is loading (or if it was not found)
  if (!deal) {
    return (
      <main className="deals-page">
        {error ? <p className="deals-error">{error}</p> : <p className="deals-empty">Loading...</p>}
      </main>
    );
  }

  return (
    <main className="deals-page">
      <form className="book-card" onSubmit={handleSubmit}>
        <SlotPhoto slot={deal} />
        <span className="deal-category">{deal.category}</span>
        <h1 className="deals-title">{deal.serviceName}</h1>
        {deal.description && <p className="deals-subtitle">{deal.description}</p>}

        <p className="deal-info"><CalendarDays size={15} /> {formatDate(deal.startTime)}</p>
        <p className="deal-info"><Clock3 size={15} /> {deal.durationMinutes} minutes</p>
        <p className="deal-info deal-spots"><Flame size={15} /> {deal.spotsLeft} spots left</p>
        <Countdown startTime={deal.startTime} />

        <div className="deal-prices">
          <del>EGP {deal.originalPrice}</del>
          <strong>EGP {deal.dealPrice}</strong>
        </div>

        {error && <p className="deals-error">{error}</p>}

        <label className="book-field">
          <span>Number of spots</span>
          <input
            type="number"
            min="1"
            max={deal.spotsLeft}
            value={spots}
            onChange={(e) => setSpots(e.target.value)}
            required
          />
        </label>

        <p className="book-total">
          Total: <strong>EGP {Number(spots) * deal.dealPrice}</strong>
        </p>

        <button type="submit" className="btn-book">Book Now</button>
      </form>
    </main>
  );
}