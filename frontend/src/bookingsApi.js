import { api } from "./api";

// One place for the booking requests (use case 4).
// api() adds the login token and turns API errors into thrown Errors.

// All upcoming deals: GET /api/deals
export function getDeals() {
  return api("/deals");
}

// One deal: GET /api/deals/:id
export function getDeal(id) {
  return api(`/deals/${id}`);
}

// Book a slot: POST /api/bookings
export function bookSlot(slotId, spots) {
  return api("/bookings", { method: "POST", body: { slotId, spots } });
}

// The customer's bookings: GET /api/bookings/mine
export function getMyBookings() {
  return api("/bookings/mine");
}