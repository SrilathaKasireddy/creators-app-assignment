import {
  House,
  CalendarDays,
  MessageCircle,
  ChartNoAxesColumnIncreasing,
  Handshake,
  Zap,
  CalendarRange,
  Wallet,
  BookOpen,
  ChevronRight,
  ChevronsUpDown,
} from "lucide-react";

import "../styles/DashboardSidebar.css";

const navigationGroups = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Home", icon: House },
      { label: "Bookings", icon: CalendarDays },
      { label: "Messages", icon: MessageCircle },
      { label: "Analytics", icon: ChartNoAxesColumnIncreasing },
    ],
  },
  {
    title: "MAIN",
    items: [
      { label: "Brands & Work", icon: Handshake, count: 3 },
      { label: "DM Automation", icon: Zap },
      { label: "Scheduling Posts", icon: CalendarRange },
    ],
  },
  {
    title: "MORE",
    items: [
      { label: "Wallet & Earnings", icon: Wallet },
      { label: "Learn & Earn", icon: BookOpen },
    ],
  },
];

export default function DashboardSidebar({
  activePage = "Bookings",
  onNavigate,
  onWebsiteClick,
  onAccountClick,
  profile,
}) {
  const username = profile?.username || "aanya";

  const fullName = profile?.firstName
    ? `${profile.firstName} ${profile.lastName || ""}`.trim()
    : "Karina Dang";

  const initials = fullName
    .split(" ")
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <aside className="dashboard-sidebar">
      <div className="ds-logo">
        <span className="ds-logo-symbol" />
        <span>Creators.app</span>
      </div>

      <div className="ds-website-section">
        <p className="ds-section-label">YOUR WEBSITE</p>

        <button
          type="button"
          className="ds-website-link"
          onClick={onWebsiteClick}
          disabled={!onWebsiteClick}
        >
          <span className="ds-avatar">
            {profile?.profilePhoto ? (
              <img src={profile.profilePhoto} alt="" />
            ) : (
              "AK"
            )}
          </span>

          <span className="ds-website-url">
            creators.app/{username}
          </span>

          <ChevronRight size={16} />
        </button>
      </div>

      <nav className="ds-navigation" aria-label="Dashboard">
        {navigationGroups.map((group) => (
          <div className="ds-nav-group" key={group.title}>
            <p className="ds-section-label">{group.title}</p>

            <div className="ds-nav-items">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.label;

                return (
                  <button
                    type="button"
                    key={item.label}
                    className={`ds-nav-item ${
                      isActive ? "ds-nav-active" : ""
                    }`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => onNavigate?.(item.label)}
                    disabled={!onNavigate && !isActive}
                  >
                    <Icon size={16} strokeWidth={1.6} />

                    <span>{item.label}</span>

                    {item.count && (
                      <span className="ds-nav-count">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <button
        type="button"
        className="ds-account-block"
        onClick={onAccountClick}
        disabled={!onAccountClick}
      >
        <span className="ds-avatar">
          {profile?.profilePhoto ? (
            <img src={profile.profilePhoto} alt="" />
          ) : (
            initials
          )}
        </span>

        <span className="ds-account-details">
          <span className="ds-account-name">{fullName}</span>

          <span className="ds-account-email">
            {profile?.email || "karinadang.design@gmail"}
          </span>
        </span>

        <ChevronsUpDown size={16} strokeWidth={1.5} />
      </button>
    </aside>
  );
}