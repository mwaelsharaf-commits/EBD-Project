import { useEffect, useState } from "react";
import { CalendarDays, Users } from "lucide-react";
import { getMyBookings } from "../bookingsApi";
import "./deals.css";

// Shows a date like "Fri, Dec 4, 6:00 PM"
function formatDate(value) {
  return new Date(value).toLocaleString("en-US", {
    weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the customer's bookings when the page opens
  useEffect(() => {
    getMyBookings()
      .then((data) => setBookings(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="deals-page">
      <h1 className="deals-title">My Bookings</h1>
      <p className="deals-subtitle">The slots you have booked</p>

      {error && <p className="deals-error">{error}</p>}
      {loading && <p className="deals-empty">Loading your bookings...</p>}
      {!loading && bookings.length === 0 && (
        <p className="deals-empty">You have no bookings yet.</p>
      )}

      <div className="bookings-list">
        {bookings.map((booking) => (
          <article key={booking._id} className="booking-card">
            <div>
              {/* booking.slot is the full slot, thanks to populate("slot") in the back end */}
              <h3>{booking.slot.serviceName}</h3>
              <p className="deal-info"><CalendarDays size={15} /> {formatDate(booking.slot.startTime)}</p>
              <p className="deal-info"><Users size={15} /> {booking.spots} spots</p>
            </div>
            <strong className="booking-total">EGP {booking.totalPrice}</strong>
          </article>
        ))}
      </div>
    </main>
  );
}