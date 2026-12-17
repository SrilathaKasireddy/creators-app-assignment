import { useState } from "react";

import Header from "./components/Header";
import LandingPage from "./pages/Landingpage.jsx";
import AuthModal from "./components/AuthModal";
import CreatorWebsite from "./components/CreatorWebsite";
import DashboardSidebar from "./components/DashboardSidebar";
import Bookings from "./pages/Bookings";
import Availability from "./pages/Availability";

export default function App() {
  const [authMode, setAuthMode] = useState(null);
  const [creatorProfile, setCreatorProfile] = useState(null);
  const [currentPage, setCurrentPage] = useState("landing");
  const [websiteSettings, setWebsiteSettings] = useState(null);

  function openAuth(mode) {
    setAuthMode(mode);
  }

  function closeAuth() {
    setAuthMode(null);
  }

  const handleProfileComplete = (profileData) => {
    setCreatorProfile(profileData);
    setAuthMode(null);
    setCurrentPage("creator-website");
  };

  const handleWebsiteComplete = (settings) => {
    setWebsiteSettings(settings);
    setCurrentPage("website-builder");
  };

  const handleSkipToDashboard = (settings) => {
    setWebsiteSettings(settings);
    setAuthMode(null);
    setCurrentPage("dashboard");
  };

  const handleNavigate = (page) => {
    if (page === "Home") {
      setCurrentPage("dashboard");
    }

    if (page === "Bookings") {
      setCurrentPage("bookings");
    }
  };

  const sidebarProps = {
    profile: creatorProfile,
    onNavigate: handleNavigate,
    onWebsiteClick: () => setCurrentPage("creator-website"),
  };

  // Creator website preview
  if (currentPage === "creator-website") {
    return (
      <CreatorWebsite
        profile={creatorProfile}
        onComplete={handleWebsiteComplete}
        onSkip={handleSkipToDashboard}
      />
    );
  }

  // Website builder
  if (currentPage === "website-builder") {
    return (
      <main style={{ padding: "40px" }}>
        <h1>Website Builder</h1>

        <p>
          Website customization selected for{" "}
          {websiteSettings?.username}
        </p>

        <button
          onClick={() => setCurrentPage("creator-website")}
        >
          Back to Preview
        </button>

        <button
          onClick={() => setCurrentPage("dashboard")}
        >
          Go to Dashboard
        </button>
      </main>
    );
  }

  // Creator dashboard
  if (currentPage === "dashboard") {
    return (
      <div className="bookings-layout">
        <DashboardSidebar
          {...sidebarProps}
          activePage="Home"
        />

        <main className="bookings-main">
          <h1>Creator Dashboard</h1>

          <p>
            Welcome,{" "}
            {creatorProfile?.firstName || "Creator"}
          </p>

          <button
            className="bookings-hours-btn"
            onClick={() => setCurrentPage("bookings")}
          >
            Manage Bookings
          </button>
        </main>
      </div>
    );
  }

  // Bookings screens: C0, C1, C48, C50
  if (currentPage === "bookings") {
    return (
      <Bookings
        sidebarProps={sidebarProps}
        onSetup={() => setCurrentPage("availability")}
        onOpenAvailability={() =>
          setCurrentPage("availability")
        }
      />
    );
  }

  // Availability screens
  if (currentPage === "availability") {
    return (
      <Availability
        sidebarProps={sidebarProps}
        onBack={() => setCurrentPage("bookings")}
      />
    );
  }

  // Original landing page and authentication
  return (
    <div className="page-shell">
      <div inert={authMode ? true : undefined}>
        <Header onOpenAuth={openAuth} />

        <main>
          <LandingPage onOpenAuth={openAuth} />
        </main>
      </div>

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={closeAuth}
          onProfileComplete={handleProfileComplete}
        />
      )}
    </div>
  );
}