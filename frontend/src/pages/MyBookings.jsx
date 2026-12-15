import SlotPhoto from "../components/SlotPhoto";

import { useEffect, useState } from "react";
import { CalendarDays, Users } from "lucide-react";
import {
  getMyBookings,
  updateBooking,
  cancelBooking
} from "../bookingsApi";
import "./deals.css";

function formatDate(value) {
  return new Date(value).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalType, setModalType] = useState("");
  const [newSpots, setNewSpots] = useState(1);

  function loadBookings() {
    getMyBookings()
      .then((data) => setBookings(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadBookings();
  }, []);

  // Open the edit modal
  function handleEdit(booking) {
    setSelectedBooking(booking);
    setNewSpots(booking.spots);
    setModalType("edit");
  }

  // Save the updated booking
  async function saveEdit() {
    if (!Number.isInteger(Number(newSpots)) || Number(newSpots) < 1) {
      setError("Please choose at least 1 spot.");
      return;
    }

    try {
      await updateBooking(selectedBooking._id, Number(newSpots));
      setModalType("");
      setSelectedBooking(null);
      setError("");
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  }

  // Open the cancellation confirmation modal
  function handleCancel(booking) {
    setSelectedBooking(booking);
    setModalType("cancel");
  }

  // Confirm cancellation
  async function confirmCancel() {
    try {
      await cancelBooking(selectedBooking._id);
      setModalType("");
      setSelectedBooking(null);
      setError("");
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  }

  function closeModal() {
    setModalType("");
    setSelectedBooking(null);
  }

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
            <SlotPhoto slot={booking.slot} />
            <div>
              <h3>{booking.slot.serviceName}</h3>

              <p className="deal-info">
                <CalendarDays size={15} />
                {formatDate(booking.slot.startTime)}
              </p>

              <p className="deal-info">
                <Users size={15} />
                {booking.spots} spots
              </p>
            </div>

            <div className="booking-actions">
              <strong className="booking-total">
                EGP {booking.totalPrice}
              </strong>

              <div className="booking-buttons">
                <button
                  className="edit-booking-btn"
                  onClick={() => handleEdit(booking)}
                >
                  Edit
                </button>

                <button
                  className="cancel-booking-btn"
                  onClick={() => handleCancel(booking)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Edit Booking Modal */}
      {modalType === "edit" && (
        <div className="booking-modal-overlay">
          <div className="booking-modal">
            <h2>Edit Booking</h2>
            <p>Change the number of spots for your booking.</p>

            <label>Number of spots</label>
            <input
              type="number"
              min="1"
              value={newSpots}
              onChange={(e) => setNewSpots(e.target.value)}
            />

            <div className="modal-buttons">
              <button className="modal-save-btn" onClick={saveEdit}>
                Save Changes
              </button>

              <button className="modal-close-btn" onClick={closeModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Booking Confirmation Modal */}
      {modalType === "cancel" && (
        <div className="booking-modal-overlay">
          <div className="booking-modal">
            <h2>Cancel Booking</h2>
            <p>Are you sure you want to cancel this booking?</p>

            <div className="modal-buttons">
              <button className="modal-delete-btn" onClick={confirmCancel}>
                Yes, Cancel Booking
              </button>

              <button className="modal-close-btn" onClick={closeModal}>
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
