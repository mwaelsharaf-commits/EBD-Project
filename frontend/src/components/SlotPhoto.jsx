import { useState } from "react";
import { photoIndex } from "./slotPhotos.js";
import "./slotPhoto.css";

export default function SlotPhoto({ slot }) {
  const [failed, setFailed] = useState(null);
  const url = slot.imageUrl || slot.photoUrl;
  const index = photoIndex(slot);
  return (
    <div className="slot-photo" aria-hidden="true">
      {url && failed !== url ? (
        <img alt="" src={url} onError={() => setFailed(url)} loading="lazy" />
      ) : (
        <div className="slot-tile" style={{
          "--col": index % 4, "--row": Math.floor(index / 4)
        }} />
      )}
    </div>
  );
}
