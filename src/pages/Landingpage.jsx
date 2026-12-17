function LandingPage({ onOpenAuth }) {
  return (
    <div className="page-shell">
      <main>
        <section className="hero" id="home" aria-labelledby="hero-heading">
          <p className="eyebrow">PLACEHOLDER EYEBROW TEXT</p>

          <h1 id="hero-heading">
            Lo-Fi Dummy Headline Goes
            <br className="desktop-break" /> Here
          </h1>

          <p className="hero-copy">
            Placeholder supporting copy for the dummy landing page. This text
            stands in for real messaging until content is finalized.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => onOpenAuth("signup")}
            >
              Get Started
            </button>

            <a className="secondary-button" href="#learn-more">
              Learn More
            </a>
          </div>

          <div
            className="image-placeholder"
            id="learn-more"
            role="img"
            aria-label="Image placeholder"
          >
            <span>IMAGE PLACEHOLDER</span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LandingPage;
