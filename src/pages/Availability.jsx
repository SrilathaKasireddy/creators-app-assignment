import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Globe,
  Plus,
  Shield,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";
import DashboardSidebar from "../components/DashboardSidebar";
import "../styles/Availability.css";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const defaults = {
  hours: [
    [
      ["10:00", "13:00"],
      ["15:00", "18:00"],
    ],
    [
      ["10:00", "13:00"],
      ["14:00", "18:00"],
    ],
    [["10:00", "18:00"]],
    [
      ["11:00", "13:00"],
      ["14:00", "18:00"],
    ],
    [["10:00", "16:00"]],
    [["11:00", "14:00"]],
    [],
  ],
  timezone: "Asia/Kolkata (IST)",
  blocked: [
    { id: 1, start: "2026-10-15", end: "2026-10-18", reason: "Travelling" },
  ],
  rules: ["15 min", "24 hours", "30 days ahead"],
};
const clone = (v) => JSON.parse(JSON.stringify(v));
const format = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
const ruleLabels = [
  "Break between calls",
  "Notice before a booking",
  "Book up to",
];
const ruleOptions = [
  ["0 min", "5 min", "15 min", "30 min", "60 min"],
  ["1 hour", "2 hours", "12 hours", "24 hours", "48 hours"],
  ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"],
];
export default function Availability({
  onBack,
  onOpenBookingPage,
  onOpenPricing,
  sidebarProps,
}) {
  const [saved, setSaved] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("creatorAvailability")) ||
        clone(defaults)
      );
    } catch {
      return clone(defaults);
    }
  });
  const [data, setData] = useState(() => clone(saved));
  const [modal, setModal] = useState(null);
  const [draft, setDraft] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [month, setMonth] = useState(new Date(2026, 9, 1));
  const [rangePending, setRangePending] = useState(false);
  const [destination, setDestination] = useState("back");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [message]);
  const dirty = JSON.stringify(data) !== JSON.stringify(saved);
  const update = (key, value) => {
    setData((p) => ({ ...p, [key]: value }));
    setMessage("");
  };
  const changeHours = (i, slots) =>
    update(
      "hours",
      data.hours.map((s, j) => (i === j ? slots : s)),
    );
  const edit = (i, j) => {
    const slot = data.hours[i][j] || ["19:00", "21:00"];
    setDraft({ start: slot[0], end: slot[1] });
    setModal({ type: "slot", i, j });
  };
  const close = () => setModal(null);
  const slotValid =
    modal?.type === "slot" &&
    draft.start < draft.end &&
    !data.hours[modal.i].some(
      ([a, b], j) => j !== modal.j && draft.start < b && draft.end > a,
    );
  const times = Array.from(
    { length: 48 },
    (_, i) =>
      `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
  );
  const same = (i, j) =>
    JSON.stringify(data.hours[i]) === JSON.stringify(data.hours[j]);
  const navigate = (target) =>
    target === "pricing" ? onOpenPricing?.() : onBack?.();
  const requestLeave = (target) => {
    if (saving) return;
    if (dirty || modal?.type === "slot") {
      setDestination(target);
      setModal({ type: "leave" });
    } else navigate(target);
  };
  const save = (leave = false) => {
    if (saving) return;
    setSaving(true);
    close();
    setTimeout(() => {
      try {
        localStorage.setItem("creatorAvailability", JSON.stringify(data));
        setSaved(clone(data));
        setMessage("Availability saved · Your booked calls stay as they are");
        if (leave) navigate(destination);
      } catch {
        setMessage("Could not save. Please try again.");
      } finally {
        setSaving(false);
      }
    }, 800);
  };
  useEffect(() => {
    const warn = (e) => {
      if (dirty || saving) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, saving]);
  const dateKey = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const blockedDate = (d) =>
    data.blocked.some((b) => d >= b.start && d <= b.end);
  const rangeValid =
    draft.start &&
    draft.end &&
    !data.blocked.some((b) => draft.start <= b.end && draft.end >= b.start);
  const calls = [
    {
      date: "2026-10-21",
      name: "Ananya Rao",
      detail: "Wed, Oct 21 · 6:00 PM · Voice",
    },
    {
      date: "2026-10-22",
      name: "Mamaearth",
      detail: "Thu, Oct 22 · 2:00 PM · Video",
    },
  ].filter((c) => c.date >= draft.start && c.date <= draft.end);
  const selectDate = (d) => {
    if (!rangePending) {
      setDraft((p) => ({ ...p, start: d, end: d }));
      setRangePending(true);
    } else {
      setDraft((p) => ({
        ...p,
        start: d < p.start ? d : p.start,
        end: d < p.start ? p.start : d,
      }));
      setRangePending(false);
    }
  };
  return (
    <div className="av-shell">
      <DashboardSidebar {...sidebarProps} activePage="Bookings" />
      <main className="av-main">
        <button className="av-back" onClick={() => requestLeave("back")}>
          <ArrowLeft size={14} /> Bookings
        </button>
        <header className="av-header">
          <div>
            <h1>{onOpenPricing ? "Availability & pricing" : "Availability"}</h1>
            <p>Set when people can book you, and what your calls cost.</p>
          </div>
          <div className="av-actions">
            <label className="av-zone">
              <Globe size={14} />
              <select
                aria-label="Timezone"
                value={data.timezone}
                onChange={(e) => update("timezone", e.target.value)}
              >
                {[
                  "Asia/Kolkata (IST)",
                  "UTC",
                  "Europe/London",
                  "America/New_York",
                  "Asia/Dubai",
                ].map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </label>
            <button
              className={`av-primary ${saving ? "av-saving" : ""}`}
              disabled={!dirty || saving || modal?.type === "slot"}
              onClick={() => save()}
            >
              {saving ? "Saving…" : "Save availability"}
            </button>
          </div>
        </header>
        {onOpenPricing && (
          <div className="av-tabs">
            <button className="av-primary">Availability</button>
            <button
              className="av-outline"
              onClick={() => requestLeave("pricing")}
            >
              Pricing
            </button>
          </div>
        )}
        {message && (
          <div
            className={`av-toast ${message.startsWith("Availability saved") ? "av-success" : ""}`}
            role="status"
          >
            {message.startsWith("Availability saved") && <Check size={16} />}{" "}
            {message}
          </div>
        )}
        <fieldset className="av-lock" disabled={saving}>
          <div className="av-grid">
            <section className="av-card av-week">
              <div>
                <h2>Weekly hours</h2>
                <p>
                  Set when you’re free. Fans and brands book from these hours —
                  you approve every request. Brand calls follow your AI agent’s
                  hours while it’s on.
                </p>
              </div>
              <div>
                {days.map((day, i) => (
                  <div className="av-day" key={day}>
                    <label className="av-day-name">
                      <input
                        type="checkbox"
                        checked={!!data.hours[i].length}
                        onChange={(e) =>
                          changeHours(
                            i,
                            e.target.checked ? [["10:00", "18:00"]] : [],
                          )
                        }
                      />
                      {day}
                    </label>
                    <div className="av-slots">
                      {data.hours[i].length ? (
                        <>
                          {data.hours[i].map(([a, b], j) => (
                            <button key={j} onClick={() => edit(i, j)}>
                              {format(a)} – {format(b)}
                            </button>
                          ))}
                          <button
                            aria-label={`Add hours for ${day}`}
                            onClick={() => edit(i, data.hours[i].length)}
                          >
                            <Plus size={14} />
                          </button>
                        </>
                      ) : (
                        <span>Unavailable</span>
                      )}
                      {modal?.type === "slot" && modal.i === i && (
                        <div className="av-inline">
                          <select
                            aria-label="Start time"
                            value={draft.start}
                            onChange={(e) =>
                              setDraft({ ...draft, start: e.target.value })
                            }
                          >
                            {times.map((t) => (
                              <option
                                key={t}
                                value={t}
                                disabled={data.hours[i].some(
                                  ([a, b], j) =>
                                    j !== modal.j && t >= a && t < b,
                                )}
                              >
                                {format(t)}
                              </option>
                            ))}
                          </select>
                          <span>–</span>
                          <select
                            aria-label="End time"
                            value={draft.end}
                            onChange={(e) =>
                              setDraft({ ...draft, end: e.target.value })
                            }
                          >
                            {times.map((t) => (
                              <option
                                key={t}
                                value={t}
                                disabled={
                                  t <= draft.start ||
                                  data.hours[i].some(
                                    ([a, b], j) =>
                                      j !== modal.j && draft.start < b && t > a,
                                  )
                                }
                              >
                                {format(t)}
                              </option>
                            ))}
                          </select>
                          <button
                            className="av-inline-confirm"
                            aria-label="Confirm hours"
                            disabled={!slotValid}
                            onClick={() => {
                              const slots = [...data.hours[i]];
                              slots[modal.j] = [draft.start, draft.end];
                              changeHours(
                                i,
                                slots.sort((a, b) => a[0].localeCompare(b[0])),
                              );
                              close();
                            }}
                          >
                            <Check size={14} />
                          </button>
                          <button aria-label="Cancel editing" onClick={close}>
                            <X size={14} />
                          </button>
                          {modal.j < data.hours[i].length && (
                            <button
                              onClick={() => {
                                changeHours(
                                  i,
                                  data.hours[i].filter((_, j) => j !== modal.j),
                                );
                                close();
                              }}
                            >
                              Remove
                            </button>
                          )}
                          {!slotValid && (
                            <small className="av-error">
                              Choose non-overlapping hours.
                            </small>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      className="av-copy"
                      disabled={!data.hours[i].length}
                      onClick={() => {
                        setDraft({ targets: [] });
                        setModal({ type: "copy", i });
                      }}
                    >
                      Copy
                    </button>
                    {modal?.type === "copy" && modal.i === i && (
                      <div
                        className="av-popover"
                        role="dialog"
                        aria-label="Copy hours"
                      >
                        <strong>Copy {day}’s hours to</strong>
                        <p>
                          {data.hours[i]
                            .map(([a, b]) => `${format(a)} – ${format(b)}`)
                            .join(", ")}
                        </p>
                        {days.some((_, j) => j !== i && same(i, j)) && (
                          <div className="av-match">
                            {days
                              .filter((_, j) => j !== i && same(i, j))
                              .join(", ")}{" "}
                            already have these hours — nothing to copy there.
                          </div>
                        )}
                        {days.map(
                          (d, j) =>
                            j !== i && (
                              <label className="av-copy-target" key={d}>
                                <input
                                  type="checkbox"
                                  disabled={same(i, j)}
                                  checked={draft.targets.includes(j)}
                                  onChange={(e) =>
                                    setDraft({
                                      targets: e.target.checked
                                        ? [...draft.targets, j]
                                        : draft.targets.filter((x) => x !== j),
                                    })
                                  }
                                />
                                <span>{d}</span>
                                <small>
                                  {same(i, j)
                                    ? "Same hours"
                                    : !data.hours[j].length
                                      ? "Turns it on"
                                      : ""}
                                </small>
                              </label>
                            ),
                        )}
                        <p>Replaces the hours on the days you pick.</p>
                        <div className="av-dialog-actions">
                          <button className="av-outline" onClick={close}>
                            Cancel
                          </button>
                          <button
                            className="av-primary"
                            disabled={!draft.targets.length}
                            onClick={() => {
                              update(
                                "hours",
                                data.hours.map((slots, j) =>
                                  draft.targets.includes(j)
                                    ? clone(data.hours[i])
                                    : slots,
                                ),
                              );
                              close();
                            }}
                          >
                            Copy to{" "}
                            {draft.targets.length === 1
                              ? days[draft.targets[0]]
                              : `${draft.targets.length} days`}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="av-note">
                <Shield size={16} />
                <span>
                  Changes to your hours only apply to new bookings — calls
                  already booked won’t change. Every request needs your
                  approval, and unanswered requests expire after 48h or 2h
                  before the call.
                </span>
              </div>
            </section>
            <aside className="av-right">
              <section className="av-card av-unavailable">
                <h2>Unavailable days</h2>
                <p>
                  No one can book you on these days. If your AI agent is on, it
                  still takes brand calls.
                </p>
                {data.blocked.map((b) => (
                  <div className="av-blocked" key={b.id}>
                    <div className="av-date">
                      <small>
                        {new Date(b.start + "T00:00:00")
                          .toLocaleString("en", { month: "short" })
                          .toUpperCase()}
                      </small>
                      <strong>
                        {b.start.slice(-2)}
                        {b.start !== b.end ? "–" + b.end.slice(-2) : ""}
                      </strong>
                    </div>
                    <div>
                      <strong>{b.reason || "Unavailable"}</strong>
                      <p>Unavailable all day</p>
                    </div>
                    <button
                      aria-label="Remove unavailable days"
                      onClick={() =>
                        update(
                          "blocked",
                          data.blocked.filter((x) => x.id !== b.id),
                        )
                      }
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <button
                  className="av-outline"
                  onClick={() => {
                    setDraft({ start: "", end: "", reason: "" });
                    setMonth(new Date(2026, 9, 1));
                    setRangePending(false);
                    setModal({ type: "blocked" });
                  }}
                >
                  Add unavailable days
                </button>
              </section>
              <section className="av-card av-rules">
                <h2>Booking rules</h2>
                <p>Recommended settings — most creators keep these.</p>
                {ruleLabels.map((label, i) => (
                  <label className="av-rule" key={label}>
                    {label}
                    <select
                      value={data.rules[i]}
                      onChange={(e) =>
                        update(
                          "rules",
                          data.rules.map((v, j) =>
                            j === i ? e.target.value : v,
                          ),
                        )
                      }
                    >
                      {ruleOptions[i].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                ))}
                <button
                  className="av-reset"
                  onClick={() => update("rules", [...defaults.rules])}
                >
                  Reset to recommended
                </button>
              </section>
              <section className="av-card av-barter">
                <h2>Barter collaborations</h2>
                <p>
                  Whether brands can offer you a product-exchange deal instead
                  of a paid one — based on your Instagram follower count.
                </p>
                <strong>
                  ● Available to you — under 10,000 Instagram followers
                </strong>
                <p>
                  AI never takes a barter call, even if your AI agent is on.
                  You’ll handle those yourself.
                </p>
              </section>
            </aside>
          </div>
        </fieldset>
        <div className="av-floating">
          <Globe size={16} />
          <div>
            <small>Your booking page</small>
            <strong>creator.link/aisha</strong>
          </div>
          <button
            className="av-outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  "https://creator.link/aisha",
                );
                setMessage("Booking link copied");
              } catch {
                setMessage("Unable to copy link");
              }
            }}
          >
            Copy
          </button>
          <button
            className="av-primary"
            onClick={() =>
              onOpenBookingPage
                ? onOpenBookingPage()
                : setMessage("Booking page preview is not implemented yet.")
            }
          >
            <ArrowUpRight size={14} /> Open
          </button>
        </div>
      </main>
      {(modal?.type === "blocked" || modal?.type === "leave") && (
        <div className="av-overlay">
          <section
            className={`av-dialog ${modal.type === "blocked" ? "av-calendar-dialog" : "av-leave-dialog"}`}
            role="dialog"
            aria-modal="true"
            aria-label={
              modal.type === "blocked"
                ? "Add unavailable days"
                : "Save changes to availability?"
            }
          >
            {modal.type === "leave" ? (
              <>
                <h2>Save changes to availability?</h2>
                <p>
                  {destination === "pricing"
                    ? "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."
                    : "You changed your weekly hours. If you leave now, these changes won’t be saved."}
                </p>
                <div className="av-dialog-actions av-leave-actions">
                  <button
                    className="av-outline"
                    onClick={() => {
                      setData(clone(saved));
                      close();
                      navigate(destination);
                    }}
                  >
                    Discard
                  </button>
                  <button className="av-primary" onClick={() => save(true)}>
                    {destination === "pricing"
                      ? "Save availability"
                      : "Save and leave"}
                  </button>
                </div>
                <button className="av-reset av-keep" onClick={close}>
                  {destination === "pricing"
                    ? "Stay on Availability"
                    : "Keep editing"}
                </button>
              </>
            ) : (
              <>
                <button className="av-close" aria-label="Close" onClick={close}>
                  <X size={18} />
                </button>
                <h2>Add unavailable days</h2>
                <p>
                  Pick the days you’re not available. No one can book you on
                  these days.
                </p>
                <div className="av-calendar">
                  <div className="av-month">
                    <button
                      aria-label="Previous month"
                      onClick={() =>
                        setMonth(
                          new Date(
                            month.getFullYear(),
                            month.getMonth() - 1,
                            1,
                          ),
                        )
                      }
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <strong>
                      {month.toLocaleString("en", {
                        month: "long",
                        year: "numeric",
                      })}
                    </strong>
                    <button
                      aria-label="Next month"
                      onClick={() =>
                        setMonth(
                          new Date(
                            month.getFullYear(),
                            month.getMonth() + 1,
                            1,
                          ),
                        )
                      }
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="av-calendar-grid">
                    {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
                      <small key={d}>{d}</small>
                    ))}
                    {Array.from(
                      { length: (month.getDay() + 6) % 7 },
                      (_, i) => (
                        <span key={`blank${i}`} />
                      ),
                    )}
                    {Array.from(
                      {
                        length: new Date(
                          month.getFullYear(),
                          month.getMonth() + 1,
                          0,
                        ).getDate(),
                      },
                      (_, i) => {
                        const d = dateKey(
                          new Date(
                            month.getFullYear(),
                            month.getMonth(),
                            i + 1,
                          ),
                        );
                        return (
                          <button
                            key={d}
                            disabled={blockedDate(d) || d < "2026-10-12"}
                            className={
                              d === draft.start || d === draft.end
                                ? "av-date-edge"
                                : d > draft.start && d < draft.end
                                  ? "av-date-range"
                                  : ""
                            }
                            onClick={() => selectDate(d)}
                          >
                            {i + 1}
                          </button>
                        );
                      },
                    )}
                  </div>
                  <p>Oct 15–18 is already unavailable (Travelling).</p>
                </div>
                {draft.start && (
                  <div className="av-range">
                    <CalendarDays size={14} />
                    {draft.start} – {draft.end} ·{" "}
                    {Math.round(
                      (Date.parse(draft.end) - Date.parse(draft.start)) /
                        86400000,
                    ) + 1}{" "}
                    days unavailable
                  </div>
                )}
                <label>
                  Note for yourself (optional)
                  <input
                    placeholder="e.g. Goa shoot"
                    value={draft.reason}
                    onChange={(e) =>
                      setDraft({ ...draft, reason: e.target.value })
                    }
                  />
                </label>
                {calls.length > 0 && (
                  <div className="av-call-warning">
                    <strong>
                      <AlertTriangle size={14} /> {calls.length} booked{" "}
                      {calls.length === 1 ? "call falls" : "calls fall"} on
                      these days
                    </strong>
                    {calls.map((c) => (
                      <div key={c.date}>
                        <b>{c.name}</b> · {c.detail}
                      </div>
                    ))}
                    <p>
                      These calls stay booked. If you can’t make one, cancel it
                      from Upcoming — they’ll get your booking link to pick
                      another time.
                    </p>
                  </div>
                )}
                {draft.start && !rangeValid && (
                  <p className="av-error">
                    Selected range overlaps unavailable days.
                  </p>
                )}
                <div className="av-dialog-actions">
                  <button className="av-outline" onClick={close}>
                    Cancel
                  </button>
                  <button
                    className="av-primary"
                    disabled={!rangeValid}
                    onClick={() => {
                      update("blocked", [
                        ...data.blocked,
                        { ...draft, id: Date.now() },
                      ]);
                      close();
                    }}
                  >
                    Add unavailable days
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
