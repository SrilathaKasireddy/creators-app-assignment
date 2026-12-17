import { useState } from "react";
import { Menu, X } from "lucide-react";

const navItems = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"];

function Header({ onOpenAuth }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <a
        className="brand-mark"
        href="#home"
        aria-label="Creators.app home"
      />

      <button
        type="button"
        className="mobile-menu icon-button"
        onClick={() => setMenuOpen((previous) => !previous)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <nav
        id="main-navigation"
        className={`main-nav ${menuOpen ? "open" : ""}`}
        aria-label="Main navigation"
      >
        {navItems.map((item) => (
          <a
            key={item}
            href={`#${item.toLowerCase().replace(" ", "-")}`}
            onClick={() => setMenuOpen(false)}
          >
            {item}
          </a>
        ))}
      </nav>

      <div className="header-actions">
        <button
          type="button"
          className="text-link"
          onClick={() => onOpenAuth("signin")}
        >
          Sign In
        </button>

        <button
          type="button"
          className="creator-link"
          onClick={() => onOpenAuth("signup")}
        >
          Join as a Creator
        </button>
      </div>
    </header>
  );
}

export default Header;