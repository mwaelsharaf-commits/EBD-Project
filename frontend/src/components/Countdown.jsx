import { useEffect, useState } from "react";

// Live timer: how long until the slot starts. Updates every second.
export default function Countdown({ startTime }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer); // stop the timer when the page closes
  }, []);

  const msLeft = new Date(startTime).getTime() - now;
  if (msLeft <= 0) {
    return <span className="countdown">Started</span>;
  }

  const totalSeconds = Math.floor(msLeft / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <span className="countdown">
      Starts in {days > 0 && `${days}d `}{hours}h {minutes}m {seconds}s
    </span>
  );
}