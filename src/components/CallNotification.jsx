import { createContext, useContext, useEffect, useState } from "react";
import { Video, X } from "lucide-react";
import "../styles/CallNotification.css";
const CallContext = createContext(null);
export const useCallNotification = () => useContext(CallContext);
const offsets = { upcoming: 135, ready: 8, live: -2 };
export default function CallNotificationProvider({ children, enabled = true }) {
  const [mode] = useState(() =>
    new URLSearchParams(window.location.search).get("booking"),
  );
  const [start] = useState(() => Date.now() + (offsets[mode] ?? 135) * 60000);
  const [now, setNow] = useState(Date.now);
  const [cancelled, setCancelled] = useState(false);
  const [dismissed, setDismissed] = useState("");
  const [snooze, setSnooze] = useState(0);
  const [lobby, setLobby] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const minutes = Math.ceil((start - now) / 60000);
  const phase =
    now >= start + 30 * 60000
      ? "ended"
      : now >= start
        ? "live"
        : minutes <= 10
          ? "ready"
          : "upcoming";
  const configured =
    mode === "ready" ||
    mode === "live" ||
    mode === "upcoming" ||
    (mode !== "intro" && Boolean(localStorage.getItem("creatorAvailability")));
  const visible =
    enabled &&
    configured &&
    !cancelled &&
    !lobby &&
    dismissed !== phase &&
    (phase === "live" || (phase === "ready" && now >= snooze));
  const openLobby = () => {
    setDismissed(phase);
    setLobby(true);
  };
  const cancelCall = () => {
    setCancelled(true);
    setLobby(false);
  };
  return (
    <CallContext.Provider
      value={{ start, now, cancelled, cancelCall, openLobby }}
    >
      {children}
      {visible && (
        <aside
          className="cn-toast"
          aria-label="Call notification"
          role="region"
        >
          <button
            className="cn-close"
            aria-label="Dismiss notification"
            onClick={() => setDismissed(phase)}
          >
            <X size={15} />
          </button>
          <div className="cn-content">
            <span className="cn-avatar">K</span>
            <div>
              <div
                className={
                  "cn-label " + (phase === "live" ? "cn-live-label" : "")
                }
              >
                {phase === "live" ? "● LIVE NOW" : `STARTS IN ${minutes} MIN`}
              </div>
              <strong>
                {phase === "live"
                  ? "Kabir is waiting — your call has started"
                  : "Your call with Kabir is coming up"}
              </strong>
              <p>Kabir Singh · Video · 30 min</p>
            </div>
          </div>
          <div className="cn-actions">
            <button
              onClick={() =>
                phase === "live"
                  ? setDismissed(phase)
                  : setSnooze(Date.now() + 5 * 60000)
              }
            >
              {phase === "live" ? "Dismiss" : "Remind me in 5 min"}
            </button>
            <button
              className={phase === "live" ? "cn-red" : "cn-dark"}
              onClick={openLobby}
            >
              <Video size={13} />
              {phase === "live" ? "Join now" : "Open lobby"}
            </button>
          </div>
        </aside>
      )}
      {enabled && lobby && (
        <div className="cn-overlay">
          <section
            className="cn-lobby"
            role="dialog"
            aria-modal="true"
            aria-label="Call lobby"
          >
            <h2>Call lobby</h2>
            <p>Kabir Singh · Video · 30 min</p>
            <p>
              Frontend demo — camera, microphone and video calling are not
              connected.
            </p>
            <button onClick={() => setLobby(false)}>Close lobby</button>
          </section>
        </div>
      )}
    </CallContext.Provider>
  );
}
