import { useState } from "react";
import {
  Image as ImageIcon,
  User,
  BadgeCheck,
  ChevronDown,
  Send,
} from "lucide-react";

import "../styles/WebsitePreview.css";

function MediaPlaceholder({ label }) {
  return (
    <div className="wp-media-placeholder">
      {label ? (
        <span>{label}</span>
      ) : (
        <ImageIcon size={16} />
      )}
    </div>
  );
}

export default function WebsitePreview({
  profile,
  color = "#592EFF",
  font = "Geist",
}) {
  const [activeFilter, setActiveFilter] =
    useState("All");

  const [activeTab, setActiveTab] =
    useState("Home");

  const fullName =
    [profile?.firstName, profile?.lastName]
      .filter(Boolean)
      .join(" ") || "Maya Chen";

  const username = profile?.username || "aanya";

  return (
    <section
      className="website-preview-browser"
      style={{
        "--website-accent": color,
        fontFamily: `"${font}", sans-serif`,
      }}
      aria-label="Creator website preview"
    >
      {/* Browser chrome */}

      <div className="wp-browser-chrome">
        <div className="wp-browser-dots">
          <span />
          <span />
          <span />
        </div>

        <div className="wp-browser-address">
          creators.app/{username}
        </div>
      </div>

      {/* Scrollable website */}

      <div className="wp-browser-viewport">
        <div className="wp-site">
          {/* Website navigation */}

          <nav className="wp-navigation">
            <div className="wp-nav-links">
              {["Home", "Exclusive"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={
                    activeTab === tab ? "active" : ""
                  }
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="wp-nav-actions">
              <span>Log in</span>

              <span className="wp-accent-button">
                Join
              </span>

              <Send size={12} />
            </div>
          </nav>

          <div className="wp-site-layout">
            {/* Creator profile column */}

            <aside className="wp-profile-column">
              <div className="wp-profile-card">
                <div className="wp-cover-image">
                  <ImageIcon size={30} />
                </div>

                <div className="wp-avatar">
                  {profile?.profilePhoto ? (
                    <img
                      src={profile.profilePhoto}
                      alt={`${fullName}'s profile`}
                    />
                  ) : (
                    <User size={28} />
                  )}
                </div>

                <div className="wp-profile-details">
                  <h3>
                    {fullName}
                    <BadgeCheck size={13} />
                  </h3>

                  <p>
                    Yoga teacher &amp; wellness creator.
                    Slow living, mindful movement and
                    finding balance in everyday life.
                  </p>

                  <div className="wp-profile-actions">
                    <span className="wp-accent-button">
                      Send Enquiry
                    </span>

                    <span className="wp-secondary-button">
                      Connect
                      <ChevronDown size={10} />
                    </span>
                  </div>
                </div>
              </div>

              <div className="wp-highlights">
                <h4>Highlights</h4>

                <div className="wp-highlight-items">
                  {[
                    "Flow",
                    "Studio",
                    "Goals",
                    "Q&A",
                    "Travel",
                  ].map((item) => (
                    <div key={item}>
                      <span />
                      <small>{item}</small>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            {/* Main content feed */}

            <section className="wp-feed-column">
              <div className="wp-feed-filters">
                {[
                  "All",
                  "Members Only",
                  "Public",
                ].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    className={
                      activeFilter === filter
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      setActiveFilter(filter)
                    }
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <h4>Recent</h4>

              {(activeFilter !== "Members Only" &&
                activeTab === "Home") && (
                <article className="wp-feed-post">
                  <small>Posted · 1h ago</small>

                  <div className="wp-media-grid">
                    <div className="wp-media-main">
                      <MediaPlaceholder />
                    </div>

                    <MediaPlaceholder />
                    <MediaPlaceholder />
                    <MediaPlaceholder />
                    <MediaPlaceholder label="+3" />
                  </div>

                  <p>
                    Sunday market haul + what's in my
                    studio bag this week
                  </p>

                  <small>2h ago</small>
                </article>
              )}

              {activeFilter !== "Public" && (
                <article className="wp-feed-post">
                  <p>
                    Three things I wish someone told me
                    before my first year of teaching yoga.
                    Your body will not look like your
                    students' bodies, and it is perfectly
                    okay.
                  </p>

                  <small>3h ago</small>

                  <div className="wp-media-grid wp-media-grid-second">
                    <div className="wp-media-main">
                      <MediaPlaceholder />
                    </div>

                    <MediaPlaceholder />
                    <MediaPlaceholder />
                  </div>

                  <p>Studio shoot</p>

                  <small>6h ago</small>
                </article>
              )}
            </section>

            {/* Memberships column */}

            <aside className="wp-membership-column">
              <div className="wp-event-card">
                <span className="wp-event-label">
                  UPCOMING EVENT
                </span>

                <div className="wp-event-content">
                  <h3>
                    Live Q&amp;A: Building a Slow
                    Morning Routine
                  </h3>

                  <span>Get Reminder</span>
                </div>
              </div>

              <div className="wp-subscription-heading">
                <h4>Subscriptions</h4>
                <small>View all</small>
              </div>

              <div className="wp-membership-card">
                <h4>Community</h4>

                <p className="wp-price">
                  ₹199 <small>/mo</small>
                </p>

                <small>Everything in public &amp; more</small>

                <span className="wp-accent-button">
                  Subscribe
                </span>
              </div>

              <div className="wp-membership-card">
                <h4>Inner Circle</h4>

                <p className="wp-price">
                  ₹599 <small>/mo</small>
                </p>

                <small>Everything + 1:1 access</small>

                <span className="wp-accent-button">
                  Subscribe
                </span>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}