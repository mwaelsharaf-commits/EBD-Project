import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BusinessSidebar from "../components/BusinessSidebar";
import { publishSlot } from "../slotsApi";
import "./publishSlot.css";

// The choices in the two dropdowns
const CATEGORIES = [
  "Beauty",
  "Hair",
  "Nails",
  "Spa & Massage",
  "Restaurant",
  "Café",
  "Fitness",
  "Yoga & Pilates",
  "Photography",
  "Tutoring & Classes",
  "Health & Clinic",
  "Car Services",
  "Other",
];

// value = minutes (what we save), label = what the business sees
const DURATIONS = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "1 hour" },
  { value: 75, label: "1 hour 15 minutes" },
  { value: 90, label: "1 hour 30 minutes" },
  { value: 120, label: "2 hours" },
  { value: 150, label: "2 hours 30 minutes" },
  { value: 180, label: "3 hours" },
  { value: 240, label: "4 hours" },
];

export default function PublishSlot() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // One piece of state per input 
  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState("Beauty");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("60");
  const [originalPrice, setOriginalPrice] = useState("");
  const [dealPrice, setDealPrice] = useState("");
  const [spots, setSpots] = useState("");
  const [error, setError] = useState("");

  // Only business accounts may see this page
  if (user.role !== "business") {
    return <p className="page">Only business accounts can publish slots.</p>;
  }

  // The Clear button: empty the form again
  function handleClear() {
    setServiceName("");
    setCategory("Beauty");
    setDescription("");
    setDate("");
    setTime("");
    setDuration("60");
    setOriginalPrice("");
    setDealPrice("");
    setSpots("");
    setError("");
  }

  async function handleSubmit(event) {
    // Stop the browser from reloading the page
    event.preventDefault();
    setError("");

    // Check the price here too, so the business sees the error at once
    if (Number(dealPrice) >= Number(originalPrice)) {
      setError("Deal price must be lower than the original price.");
      return;
    }

    try {
      // Send the slot to the API. Date + time become one startTime.
      await publishSlot({
        serviceName: serviceName,
        category: category,
        description: description,
        startTime: new Date(`${date}T${time}`).toISOString(),
        durationMinutes: Number(duration),
        originalPrice: Number(originalPrice),
        dealPrice: Number(dealPrice),
        totalSpots: Number(spots),
      });
      // Saved: go to My Slots, where the new slot now appears
      navigate("/business-slots");
    } catch (err) {
      // The API said no: show why, and keep the form as it is
      setError(err.message);
    }
  }

  return (
    <div className="business-layout">
      <BusinessSidebar />

      <main className="publish-main">
        <h1 className="publish-title">Publish a New Slot</h1>
        <p className="publish-subtitle">Offer your unused capacity and attract more customers</p>

        <form className="publish-card" onSubmit={handleSubmit}>
          {error && <p className="publish-error">{error}</p>}

          <label className="publish-field">
            <span>Service Name <b>*</b></span>
            <input
              type="text"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              required
            />
          </label>

          <label className="publish-field">
            <span>Category <b>*</b></span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} required>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="publish-field">
            <span>Description</span>
            <textarea
              rows="3"
              placeholder="Brief description of your service..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <div className="publish-row">
            <label className="publish-field">
              <span>Date <b>*</b></span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>

            <label className="publish-field">
              <span>Time <b>*</b></span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </label>

            <label className="publish-field">
              <span>Duration <b>*</b></span>
              <select value={duration} onChange={(e) => setDuration(e.target.value)} required>
                {DURATIONS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="publish-row">
            <label className="publish-field">
              <span>Original Price (EGP) <b>*</b></span>
              <input
                type="number"
                min="1"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                required
              />
            </label>

            <label className="publish-field">
              <span>Deal Price (EGP) <b>*</b></span>
              <input
                type="number"
                min="1"
                value={dealPrice}
                onChange={(e) => setDealPrice(e.target.value)}
                required
              />
            </label>

            <label className="publish-field">
              <span>Number of Spots <b>*</b></span>
              <input
                type="number"
                min="1"
                value={spots}
                onChange={(e) => setSpots(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="publish-buttons">
            <button type="button" className="btn-clear" onClick={handleClear}>Clear</button>
            <button type="submit" className="btn-publish">Publish Slot</button>
          </div>
        </form>
      </main>
    </div>
  );
}