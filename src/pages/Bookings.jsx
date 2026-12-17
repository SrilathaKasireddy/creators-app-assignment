import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Video,
  Handshake,
  Phone,
  Radio,
  Clock,
  ChevronRight,
  TrendingUp,
  MoreHorizontal,
  Sparkles,
  X,
  Wallet,
  Check,
} from "lucide-react";
import DashboardSidebar from "../components/DashboardSidebar";
import "../styles/Bookings.css";
import { useCallNotification } from "../components/CallNotification";
const requests = [
  {
    id: 1,
    name: "Priya Sharma",
    handle: "@priya.wellness",
    history: "First-time booking",
    type: "Video",
    duration: 30,
    price: "₹1,500",
    date: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    expires: 22,
    day: "8",
    weekday: "THU",
  },
  {
    id: 2,
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    history: "Booked 2 calls before",
    type: "Voice",
    duration: 15,
    price: "₹800",
    date: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    expires: 40,
    day: "9",
    weekday: "FRI",
  },
];
const upcoming = [
  {
    id: 3,
    name: "Kabir Singh",
    day: "5",
    weekday: "TODAY",
    type: "Video",
    duration: 30,
    time: "4:00 – 4:30 PM",
    price: "₹1,500",
  },
  {
    id: 4,
    name: "Ananya Rao",
    day: "7",
    weekday: "WED",
    type: "Voice",
    duration: 15,
    time: "6:00 – 6:15 PM",
    price: "₹800",
  },
  {
    id: 5,
    name: "Meera Iyer",
    day: "10",
    weekday: "SAT",
    type: "Video",
    duration: 30,
    time: "12:00 – 12:30 PM",
    price: "₹1,500",
  },
];
const modes = { upcoming: 135, ready: 8, live: -2 };
const Avatar = ({ name }) => <span className="bc-avatar">{name[0]}</span>;
const TypeIcon = ({ type }) =>
  type === "Voice" ? <Phone size={12} /> : <Video size={12} />;
function DeclineModal({ call, onClose, onConfirm }) {
  const first = call.name.split(" ")[0];
  const reasons = [
    "I'm not available then",
    "Not something I offer",
    "Fully booked this week",
    "Other",
  ];
  const [reason, setReason] = useState(reasons[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  return (
    <div className="bc-overlay">
      <section
        className="bc-decline-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="decline-title"
      >
        <button className="bc-close" aria-label="Close" onClick={onClose}>
          <X size={18} />
        </button>
        <h2 id="decline-title">Decline {first}'s request?</h2>
        <p className="bc-decline-sub">
          {call.date} · {call.time} · {call.type} · {call.duration} min ·{" "}
          {call.price}
        </p>
        <fieldset>
          <legend>Reason</legend>
          <div className="bc-reasons">
            {reasons.map((r) => (
              <button
                type="button"
                key={r}
                aria-pressed={reason === r}
                className={reason === r ? "selected" : ""}
                onClick={() => setReason(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="bc-decline-label" htmlFor="decline-message">
          Message for {first} <span>(optional)</span>
        </label>
        <p className="bc-decline-help">
          {first} will see this. A short note on why helps.
        </p>
        <div className="bc-decline-text">
          <textarea
            id="decline-message"
            maxLength={300}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`E.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
          />
          <small>{message.length} / 300</small>
        </div>
        <label className="bc-decline-check">
          <input
            type="checkbox"
            checked={sendLink}
            onChange={(e) => setSendLink(e.target.checked)}
          />
          <span>
            <strong>
              Send my booking link so {first} can pick another time
            </strong>
            <small>They’ll see your open times for the next 30 days.</small>
          </span>
        </label>
        <div className="bc-decline-refund">
          <Wallet size={14} />
          {first} gets their {call.price} back automatically. The slot opens up
          for others.
        </div>
        <footer>
          <button className="bc-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            className="bc-btn bc-red"
            onClick={() => onConfirm({ reason, message, sendLink })}
          >
            Decline request
          </button>
        </footer>
      </section>
    </div>
  );
}
export default function Bookings({
  onSetup,
  onOpenAvailability,
  onJoinCall,
  onPastCalls,
  onViewAgent,
  initialMode,
  sidebarProps,
}) {
  const shared = useCallNotification();
  const query = new URLSearchParams(window.location.search).get("booking");
  const [mode] = useState(() =>
    ["intro", ...Object.keys(modes)].includes(query)
      ? query
      : initialMode ||
        (localStorage.getItem("creatorAvailability") ? "upcoming" : "intro"),
  );
  const [localStart] = useState(
    () => Date.now() + (modes[mode] ?? 135) * 60000,
  );
  const [localNow, setNow] = useState(Date.now());
  const [pending, setPending] = useState(requests);
  const [calls, setCalls] = useState(() =>
    shared?.cancelled ? upcoming.filter((c) => c.id !== 3) : upcoming,
  );
  const [dialog, setDialog] = useState(null);
  const [menu, setMenu] = useState(null);
  const [notice, setNotice] = useState("");
  const [refund, setRefund] = useState(null);
  const [declined, setDeclined] = useState([]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const start = shared?.start ?? localStart;
  const now = shared?.now ?? localNow;
  useEffect(() => {
    if (shared?.cancelled) setCalls((p) => p.filter((c) => c.id !== 3));
  }, [shared?.cancelled]);
  const mins = Math.ceil((start - now) / 60000);
  const live = now >= start;
  const ended = now >= start + 30 * 60000;
  const ready = !live && mins <= 10;
  const canJoin = !ended && (live || ready);
  const remaining =
    mins >= 60
      ? `${Math.floor(mins / 60)}h ${mins % 60}m`
      : `${Math.max(0, mins)} min`;
  const elapsed = Math.floor((now - start) / 60000);
  const kabir = calls.find((c) => c.id === 3);
  const manage = onOpenAvailability || onSetup;
  const join = () => {
    if (!canJoin) return;
    if (onJoinCall) onJoinCall(kabir);
    else if (shared) shared.openLobby();
    else setDialog({ kind: "join", call: kabir });
  };
  const respond = (r, accept) => {
    setPending((p) => p.filter((x) => x.id !== r.id));
    if (accept) setCalls((p) => [...p, r]);
    setNotice(accept ? "Booking accepted" : "Booking declined");
    setDialog(null);
  };
  const decline = (r, details) => {
    respond(r, false);
    setNotice("");
    setDeclined((p) => [...p, { ...r, ...details }]);
    setRefund(r);
  };
  const undo = () => {
    if (!refund) return;
    setPending((p) =>
      [...p.filter((r) => r.id !== refund.id), refund].sort(
        (a, b) => a.id - b.id,
      ),
    );
    setDeclined((p) => p.filter((r) => r.id !== refund.id));
    setRefund(null);
  };
  useEffect(() => {
    if (!refund) return;
    const timer = setTimeout(() => setRefund(null), 10000);
    return () => clearTimeout(timer);
  }, [refund]);
  const fanPanel =
    dialog?.kind === "details" && pending.some((r) => r.id === dialog.call?.id);
  useEffect(() => {
    if (!dialog) return;
    const close = (e) => {
      if (e.key === "Escape") setDialog(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [dialog]);
  const open = (kind, call) => {
    setMenu(null);
    setDialog({ kind, call });
  };
  return (
    <div className="bookings-layout">
      <DashboardSidebar {...sidebarProps} activePage="Bookings" />
      <main className="bookings-main">
        {mode === "intro" ? (
          <>
            <header className="bookings-header">
              <h1>Bookings</h1>
              <p>Get booked for 1:1 calls by fans and brands.</p>
            </header>
            <section className="bookings-hero">
              <div className="bookings-hero-copy">
                <div className="bookings-eyebrow">BOOKINGS · 1:1 CALLS</div>
                <h2>
                  Get paid for your time,
                  <br />
                  and let brands come to you
                </h2>
                <p className="bookings-hero-description">
                  Fans book paid video or voice calls with you. Brands book
                  calls to talk collabs. You set the hours and prices — and
                  approve every request.
                </p>
                <button className="bookings-setup-btn" onClick={onSetup}>
                  Set up bookings <ArrowUpRight size={16} />
                </button>
                <p className="bookings-hero-note">
                  Takes about 3 minutes. Nothing goes live until you share your
                  link.
                </p>
              </div>
              <div className="bookings-hero-visual">
                <div className="bookings-ring ring-one" />
                <div className="bookings-ring ring-two" />
                <div className="bookings-ring ring-three" />
                <div className="booking-request-card">
                  <div className="booking-request-header">
                    <Video size={16} />
                    <div className="booking-request-info">
                      <strong>Priya Sharma</strong>
                      <span>Video · 30 min · Thu 4:00 PM</span>
                    </div>
                    <strong>₹1,500</strong>
                  </div>
                  <div className="booking-request-actions">
                    <span className="booking-decline-btn">Decline</span>
                    <span className="booking-accept-btn">Accept</span>
                  </div>
                </div>
                <div className="booking-brand-pill">
                  <Handshake size={14} />
                  Nike wants a collab call
                </div>
              </div>
            </section>
            <section className="bookings-get-started">
              <div className="bookings-progress-header">
                <span className="bookings-progress-title">
                  GET STARTED · 2 STEPS · 2 IS OPTIONAL
                </span>
                <div className="bookings-progress">
                  <div className="bookings-progress-bars">
                    <span />
                    <span />
                  </div>
                  0 of 2 done
                </div>
              </div>
              <div className="bookings-steps">
                <div className="bookings-step">
                  <div className="bookings-step-number">1</div>
                  <h3>Set your hours &amp; prices</h3>
                  <p>
                    Pick when people can book you and what each call costs — all
                    on one page.
                  </p>
                  <button className="bookings-hours-btn" onClick={onSetup}>
                    <CalendarDays size={14} /> Set hours &amp; prices
                  </button>
                </div>
                <div className="bookings-step">
                  <div className="bookings-step-number">2</div>
                  <div className="bookings-step-heading">
                    <h3>Let AI take brand calls</h3>
                    <span className="bookings-optional">Optional</span>
                  </div>
                  <p>
                    Your AI agent talks in your voice, finds out budget and
                    timeline, and sends you a summary.
                  </p>
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            <header className="bookings-header bc-header">
              <div>
                <h1>Bookings</h1>
                <p>
                  Manage 1:1 call requests from fans and brands, and your
                  upcoming calls.
                </p>
              </div>
              <button className="bc-btn" onClick={manage}>
                <CalendarDays size={15} /> Manage availability &amp; Pricing
              </button>
            </header>
            <section className="bc-stats">
              {[
                "Total live streams",
                "Total video calls",
                "Total audio calls",
                "Total bookings",
              ].map((label, i) => {
                const Icon = [Radio, Video, Phone, CalendarDays][i];
                return (
                  <article key={label}>
                    <div className="bc-stat-top">
                      <Icon size={16} />
                      <div>
                        <span>{label}</span>
                        <strong>1,000</strong>
                      </div>
                    </div>
                    <p>
                      <TrendingUp size={14} />
                      <b>+12</b> from last week
                    </p>
                  </article>
                );
              })}
            </section>
            {notice && (
              <p role="status" className="bc-notice">
                {notice}{" "}
                <button onClick={() => setNotice("")} aria-label="Dismiss">
                  <X size={14} />
                </button>
              </p>
            )}
            <div className="bc-grid">
              <div className="bc-left">
                <div className="bc-past">
                  <button
                    className="bc-link"
                    onClick={() => (onPastCalls ? onPastCalls() : open("past"))}
                  >
                    Past calls <ChevronRight size={13} />
                  </button>
                </div>
                <div className="bc-section-head">
                  <span>
                    NEEDS YOUR RESPONSE <b>{pending.length}</b>
                  </span>
                  <small>
                    Unanswered requests expire after 48h, or 2h before the call.
                  </small>
                </div>
                {pending.map((r) => (
                  <article
                    className={
                      "bc-request " +
                      (fanPanel && dialog.call.id === r.id ? "bc-selected" : "")
                    }
                    key={r.id}
                  >
                    <div className="bc-request-top">
                      <Avatar name={r.name} />
                      <div className="bc-person">
                        <div>
                          <strong>{r.name}</strong>
                          <span>
                            <TypeIcon type={r.type} /> {r.type} · {r.duration}{" "}
                            min
                          </span>
                        </div>
                        <small>
                          {r.handle} · {r.history}
                        </small>
                      </div>
                      <div className="bc-price">
                        <strong>{r.price}</strong>
                        <span>
                          <Clock size={11} /> Respond in {r.expires}h
                        </span>
                      </div>
                    </div>
                    <p className="bc-date">
                      <CalendarDays size={13} /> {r.date} · {r.time}
                    </p>
                    {r.id === 1 && mode === "upcoming" && (
                      <div className="bc-conflict">
                        <Clock size={11} /> 1 other request for this time – the
                        first one you accept gets the slot
                      </div>
                    )}
                    <div className="bc-request-bottom">
                      <button
                        className="bc-link"
                        onClick={() => open("details", r)}
                      >
                        View details <ChevronRight size={13} />
                      </button>
                      <div>
                        <button
                          className="bc-btn"
                          onClick={() => open("decline", r)}
                        >
                          Decline
                        </button>
                        <button
                          className="bc-btn bc-dark"
                          onClick={() => respond(r, true)}
                        >
                          Accept
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
                {!pending.length && (
                  <p className="bc-empty">No pending requests.</p>
                )}
                <div className="bc-section-head bc-upcoming-head">
                  <span>
                    UPCOMING <b>{calls.length}</b>
                  </span>
                </div>
                <section className="bc-upcoming">
                  {calls.map((c) => (
                    <article className="bc-call" key={c.id}>
                      <div
                        className={"bc-day " + (c.id === 3 ? "bc-today" : "")}
                      >
                        <small>{c.weekday}</small>
                        <strong>{c.day}</strong>
                      </div>
                      <Avatar name={c.name} />
                      <div className="bc-call-info">
                        <strong>{c.name}</strong>
                        <small>
                          <TypeIcon type={c.type} /> {c.time} · {c.type} ·{" "}
                          {c.duration} min · {c.price}
                        </small>
                      </div>
                      {c.id === 3 ? (
                        <>
                          <span
                            className={
                              "bc-status " +
                              (ended
                                ? ""
                                : live
                                  ? "bc-live-status"
                                  : ready
                                    ? "bc-ready-status"
                                    : "")
                            }
                          >
                            <Clock size={11} />
                            {ended
                              ? "Ended"
                              : live
                                ? "Live"
                                : `Starts in ${remaining}`}
                          </span>
                          {canJoin && (
                            <button
                              className={
                                "bc-btn " + (live ? "bc-red" : "bc-dark")
                              }
                              onClick={join}
                            >
                              <Video size={13} />
                              {live ? "Join now" : "Join"}
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          className="bc-btn"
                          onClick={() => open("details", c)}
                        >
                          Details
                        </button>
                      )}
                      <div className="bc-menu-wrap">
                        <button
                          className="bc-link"
                          aria-label={`More options for ${c.name}`}
                          onClick={() => setMenu(menu === c.id ? null : c.id)}
                        >
                          <MoreHorizontal size={16} />
                        </button>
                        {menu === c.id && (
                          <div className="bc-menu">
                            <button onClick={() => open("details", c)}>
                              View details
                            </button>
                            <button onClick={() => open("cancel", c)}>
                              Cancel booking
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                  {!calls.length && (
                    <p className="bc-empty">No upcoming calls.</p>
                  )}
                </section>
                {calls.some((c) => c.id !== 3 || !live) && (
                  <div className="bc-cancel-all">
                    <button
                      className="bc-btn bc-red"
                      onClick={() => open("cancelAll")}
                    >
                      Cancel all upcoming calls
                    </button>
                  </div>
                )}
              </div>
              <aside className="bc-right">
                {declined.length > 0 && (
                  <div className="bc-refund-summary">
                    <article>
                      <span>
                        <Clock size={13} /> Needs your response
                      </span>
                      <strong>
                        {String(pending.length + 2).padStart(2, "0")}
                      </strong>
                      <small>{pending.length} from fans · 2 from brands</small>
                    </article>
                    <article>
                      <span>
                        <CalendarDays size={13} /> Upcoming this week
                      </span>
                      <strong>
                        {String(calls.length + 2).padStart(2, "0")}
                      </strong>
                      <small>
                        {kabir
                          ? "Next: Today, 4:00 PM"
                          : "Demo brand bookings included"}
                      </small>
                    </article>
                    <article className="bc-earnings">
                      <span>
                        <Wallet size={13} /> Earned from calls · Oct
                      </span>
                      <strong>₹24,300</strong>
                      <small>+8% vs September</small>
                    </article>
                  </div>
                )}
                {kabir && (
                  <article className="bc-next">
                    <div className="bc-next-top">
                      <span>
                        {ended ? "Call ended" : live ? "Live now" : "Next call"}
                      </span>
                      <small>
                        {ended
                          ? "Completed"
                          : live
                            ? `Started ${elapsed} min ago`
                            : `In ${remaining}`}
                      </small>
                    </div>
                    <div className="bc-next-person">
                      <Avatar name="Kabir" />
                      <div>
                        <strong>Kabir Singh</strong>
                        <small>Today · 4:00 PM · Video · 30 min</small>
                      </div>
                    </div>
                    <button
                      disabled={!canJoin}
                      className={live && !ended ? "bc-red" : ""}
                      onClick={join}
                    >
                      {ended
                        ? "Call ended"
                        : live
                          ? "Join now"
                          : ready
                            ? "Join call"
                            : "Opens at 3:50 PM"}
                    </button>
                    <p>
                      {ended
                        ? "This call has ended."
                        : live
                          ? "Kabir is waiting for you."
                          : ready
                            ? "Check your camera and mic in the lobby before Kabir joins."
                            : "You can join 10 minutes before the call."}
                    </p>
                  </article>
                )}
                <article className="bc-agent">
                  <Sparkles size={17} />
                  <strong>
                    Your AI agent spoke with 2 brands — Zomato and Lenskart
                  </strong>
                  <button
                    className="bc-link"
                    onClick={() =>
                      onViewAgent ? onViewAgent() : open("agent")
                    }
                  >
                    View all <ChevronRight size={12} />
                  </button>
                </article>
              </aside>
            </div>
          </>
        )}
      </main>
      {dialog?.kind === "decline" ? (
        <DeclineModal
          key={dialog.call.id}
          call={dialog.call}
          onClose={() =>
            setDialog(
              dialog.fromDetails
                ? { kind: "details", call: dialog.call }
                : null,
            )
          }
          onConfirm={(details) => decline(dialog.call, details)}
        />
      ) : fanPanel ? (
        <div className="bc-fan-overlay" onClick={() => setDialog(null)}>
          <section
            className="bc-fan-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fan-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="bc-fan-header">
              <Avatar name={dialog.call.name} />
              <div>
                <h2 id="fan-title">{dialog.call.name}</h2>
                <p>
                  {dialog.call.handle}
                  {dialog.call.id === 1 ? " · Fan since Aug 2026" : ""}
                </p>
                <div className="bc-fan-tags">
                  <span>{dialog.call.history}</span>
                  <span>
                    <Clock size={11} /> Respond in {dialog.call.expires}h
                  </span>
                </div>
              </div>
              <button
                autoFocus
                className="bc-close"
                aria-label="Close details"
                onClick={() => setDialog(null)}
              >
                <X size={18} />
              </button>
            </header>
            <div className="bc-fan-body">
              <div className="bc-fan-row">
                <span className="bc-fan-icon">
                  <TypeIcon type={dialog.call.type} />
                </span>
                <div>
                  <small>Call</small>
                  <strong>
                    {dialog.call.type} call · {dialog.call.duration} min
                  </strong>
                </div>
              </div>
              <div className="bc-fan-row">
                <span className="bc-fan-icon">
                  <CalendarDays size={15} />
                </span>
                <div>
                  <small>When</small>
                  <strong>
                    {dialog.call.date} · {dialog.call.time} IST
                  </strong>
                  {dialog.call.id === 1 && (
                    <p>
                      1 other request for this time — the first one you accept
                      gets the slot.
                    </p>
                  )}
                </div>
              </div>
              <div className="bc-fan-row">
                <span className="bc-fan-icon">
                  <Wallet size={15} />
                </span>
                <div>
                  <small>Payment</small>
                  <strong>{dialog.call.price} paid</strong>
                  <p>
                    Held in escrow until you accept. Refunded to{" "}
                    {dialog.call.name.split(" ")[0]} automatically if you
                    decline.
                  </p>
                </div>
              </div>
              <div className="bc-fan-message">
                <small>Message from {dialog.call.name.split(" ")[0]}</small>
                <p>
                  {dialog.call.id === 1
                    ? "“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”"
                    : "“Quick fitness Q&A, following up on your last reel.”"}
                </p>
              </div>
            </div>
            <footer className="bc-fan-footer">
              <button
                className="bc-btn bc-fan-decline"
                onClick={() =>
                  setDialog({
                    kind: "decline",
                    call: dialog.call,
                    fromDetails: true,
                  })
                }
              >
                Decline
              </button>
              <button
                className="bc-btn bc-dark"
                onClick={() => respond(dialog.call, true)}
              >
                Accept
              </button>
            </footer>
          </section>
        </div>
      ) : (
        dialog && (
          <div className="bc-overlay">
            <section className="bc-dialog" role="dialog" aria-modal="true">
              <button
                className="bc-close"
                aria-label="Close"
                onClick={() => setDialog(null)}
              >
                <X size={20} />
              </button>
              <h2>
                {
                  {
                    details: "Booking details",
                    join: "Call lobby",
                    decline: "Decline request?",
                    cancel: "Cancel booking?",
                    cancelAll: "Cancel all upcoming calls?",
                    past: "Past calls",
                    agent: "AI agent summary",
                  }[dialog.kind]
                }
              </h2>
              {dialog.call && (
                <>
                  <strong>{dialog.call.name}</strong>
                  <p>
                    {dialog.call.type} · {dialog.call.duration} min ·{" "}
                    {dialog.call.price}
                  </p>
                  <p>
                    {dialog.call.date || dialog.call.weekday} ·{" "}
                    {dialog.call.time}
                  </p>
                </>
              )}
              {dialog.kind === "join" && (
                <p>
                  Demo lobby only. Real camera, microphone and video calling are
                  not connected.
                </p>
              )}
              {dialog.kind === "past" && (
                <p>Past calls screen is not connected yet.</p>
              )}
              {dialog.kind === "agent" && (
                <p>
                  Demo summary: Zomato and Lenskart contacted your AI agent.
                </p>
              )}
              {dialog.kind === "decline" && (
                <button
                  className="bc-btn bc-dark"
                  onClick={() => respond(dialog.call, false)}
                >
                  Decline request
                </button>
              )}
              {dialog.kind === "cancelAll" && (
                <>
                  <p>
                    Cancel {calls.filter((c) => c.id !== 3 || !live).length}{" "}
                    upcoming calls? Pending requests and any call already
                    started will remain unchanged. Payments are refunded in this
                    demo.
                  </p>
                  <div className="bc-cancel-actions">
                    <button className="bc-btn" onClick={() => setDialog(null)}>
                      Keep calls
                    </button>
                    <button
                      className="bc-btn bc-red"
                      onClick={() => {
                        if (!live) shared?.cancelCall();
                        setCalls((p) => p.filter((c) => c.id === 3 && live));
                        setMenu(null);
                        setDialog(null);
                        setNotice(
                          "Upcoming calls cancelled · Refunds simulated",
                        );
                      }}
                    >
                      Cancel all upcoming calls
                    </button>
                  </div>
                </>
              )}
              {dialog.kind === "cancel" && (
                <button
                  className="bc-btn bc-red"
                  onClick={() => {
                    if (dialog.call.id === 3) shared?.cancelCall();
                    setCalls((p) => p.filter((c) => c.id !== dialog.call.id));
                    setDialog(null);
                    setNotice("Booking cancelled");
                  }}
                >
                  Cancel booking
                </button>
              )}
              <button className="bc-btn" onClick={() => setDialog(null)}>
                Close
              </button>
            </section>
          </div>
        )
      )}
      {refund && (
        <div className="bc-refund-toast" role="status">
          <Check size={16} />
          <span>
            Request declined · {refund.name.split(" ")[0]} is refunded{" "}
            {refund.price}
          </span>
          <button onClick={undo}>Undo</button>
        </div>
      )}
    </div>
  );
}
