import { api } from "./api";

// One place for the slot requests 
// api() adds the login token and turns API errors into thrown Errors.

// Use case 2: send a new slot to POST /api/slots
export function publishSlot(slot) {
  return api("/slots", { method: "POST", body: slot });
}