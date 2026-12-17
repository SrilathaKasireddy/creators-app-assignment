import { useState } from "react";
import {
  Image as ImageIcon,
  CreditCard,
  Link as LinkIcon,
} from "lucide-react";

import WebsitePreview from "./WebsitePreview";

import "@fontsource/geist/400.css";
import "@fontsource/geist/700.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/700.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/urbanist/400.css";
import "@fontsource/urbanist/700.css";

import "../styles/CreatorWebsite.css";

const colors = [
  { name: "Purple", value: "#592EFF" },
  { name: "Charcoal", value: "#191919" },
  { name: "Orange", value: "#FF5500" },
  { name: "Red", value: "#EF2020" },
];

const fonts = [
  "Geist",
  "Figtree",
  "DM Sans",
  "Urbanist",
];

export default function CreatorWebsite({
  profile,
  onComplete,
  onSkip,
}) {
  const [selectedColor, setSelectedColor] =
    useState("#592EFF");

  const [selectedFont, setSelectedFont] =
    useState("Geist");

  const websiteSettings = {
    ...profile,
    color: selectedColor,
    font: selectedFont,
  };

  return (
    <main className="creator-website-page">
      <header className="creator-website-heading">
        <h1>Here's your website</h1>

        <p>
          Preview and customize the look — you can
          always change this later.
        </p>
      </header>

      <div className="creator-website-container">
        <div className="creator-website-layout">
          {/* Left: Website preview */}

          <WebsitePreview
            profile={profile}
            color={selectedColor}
            font={selectedFont}
          />

          {/* Right: Customization */}

          <aside className="creator-customize-column">
            <section className="creator-customize-panel">
              <h2>Make it yours</h2>

              <p className="creator-customize-description">
                Pick a look for your site. You can
                change this anytime.
              </p>

              {/* Color selection */}

              <div className="creator-color-section">
                <h3>Color</h3>

                <div className="creator-color-options">
                  {colors.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      className={`creator-color-option ${
                        selectedColor === color.value
                          ? "is-selected"
                          : ""
                      }`}
                      aria-pressed={
                        selectedColor === color.value
                      }
                      onClick={() =>
                        setSelectedColor(color.value)
                      }
                    >
                      <span
                        className="creator-color-circle"
                        style={{
                          backgroundColor: color.value,
                        }}
                      />

                      <span className="creator-color-name">
                        {color.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font selection */}

              <div className="creator-font-section">
                <h3>Font</h3>

                <div className="creator-font-options">
                  {fonts.map((font) => (
                    <button
                      key={font}
                      type="button"
                      aria-pressed={selectedFont === font}
                      className={`creator-font-option ${
                        selectedFont === font
                          ? "is-selected"
                          : ""
                      }`}
                      style={{ fontFamily: font }}
                      onClick={() =>
                        setSelectedFont(font)
                      }
                    >
                      <span className="creator-font-sample">
                        Aa
                      </span>

                      <span>{font}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Benefits panel */}

            <section className="creator-benefits-panel">
              <div className="creator-benefit">
                <ImageIcon size={18} />
                <span>
                  Post exclusive content for your
                  subscribers
                </span>
              </div>

              <div className="creator-benefit">
                <CreditCard size={18} />
                <span>
                  Sell memberships &amp; one-off unlocks
                </span>
              </div>

              <div className="creator-benefit">
                <LinkIcon size={18} />
                <span>
                  Replace every other bio link with
                  this one
                </span>
              </div>
            </section>
          </aside>
        </div>

        {/* Bottom action buttons */}

        <div className="creator-website-actions">
          <button
            type="button"
            className="creator-complete-button"
            onClick={() =>
              onComplete?.(websiteSettings)
            }
          >
            Complete Building the Website
          </button>

          <button
            type="button"
            className="creator-skip-button"
            onClick={() =>
              onSkip?.(websiteSettings)
            }
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}