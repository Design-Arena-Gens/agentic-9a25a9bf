import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <main>
      <div className="floating-orbits">
        <span />
        <span />
        <span />
      </div>
      <section className="container layout-base">
        <header className="layout-section hero-grid">
          <div className="stack">
            <span className="tag">AdGen – AI Creative Suite</span>
            <h1 className="section-title text-balance">
              Turn product shots into scroll-stopping Facebook &amp; Instagram ads.
            </h1>
            <p className="section-subtitle">
              Blend your prompt, product photography, and our neural design pipeline
              to produce polished, on-brand marketing visuals in seconds. Built for
              fast-moving acquisition teams and growth marketers.
            </p>
            <div className="preview-actions">
              <Link className="btn-primary" href="/create">
                Start Generating
              </Link>
              <Link className="btn-secondary" href="#how-it-works">
                See how AdGen works
              </Link>
            </div>
            <div className="marquee">
              <span>One-click compositing</span>
              <span>AI copy awareness</span>
              <span>Instant campaign handoff</span>
            </div>
          </div>
          <div className="hero-visual sparkle-bg">
            <div className="floating-badge">
              <div className="logo-mark">
                <span>AG</span>
              </div>
            </div>
            <Image
              src="/adgen-hero.png"
              alt="AdGen creative preview"
              width={720}
              height={720}
              priority
            />
          </div>
        </header>

        <section id="how-it-works" className="layout-section two-col">
          <div className="stack">
            <h2 className="section-title">Pipeline engineered for performance</h2>
            <p className="section-subtitle">
              AdGen orchestrates text-to-image and image-to-image diffusion in one
              streamlined flow. Upload your base product image, describe your dream
              campaign, and receive production-ready assets sized for paid social.
            </p>
            <div className="floating-bullets">
              <div className="floating-bullet">
                <span>1</span>
                <div>
                  <strong>Prompt aware styling</strong>
                  <p className="caption">
                    Semantic parsing keeps your brand language and key selling
                    points front-and-center.
                  </p>
                </div>
              </div>
              <div className="floating-bullet">
                <span>2</span>
                <div>
                  <strong>Lossless product masking</strong>
                  <p className="caption">
                    Preserve texture and lighting from your original product shot
                    while expanding context with AI.
                  </p>
                </div>
              </div>
              <div className="floating-bullet">
                <span>3</span>
                <div>
                  <strong>Campaign-ready exports</strong>
                  <p className="caption">
                    Export perfectly cropped assets or drop them straight into Ads
                    Manager via the API.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="stack">
            <div className="stat-cards">
              <div className="stat-card">
                <strong>2.5×</strong>
                <span>Faster iteration cycles</span>
              </div>
              <div className="stat-card">
                <strong>92%</strong>
                <span>Brand consistency score</span>
              </div>
              <div className="stat-card">
                <strong>&lt; 30s</strong>
                <span>Average generation time</span>
              </div>
            </div>
            <div className="glass-card surface-content">
              <h3 style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>
                Build a ready-to-publish campaign in three steps:
              </h3>
              <ul className="stack-sm" style={{ listStyle: "none" }}>
                <li>
                  <strong>1.</strong> Write the hook and offer your audience loves.
                </li>
                <li>
                  <strong>2.</strong> Drop in your latest product image—PNG or JPG.
                </li>
                <li>
                  <strong>3.</strong> Pick a size &amp; template, then let AdGen polish
                  the creative.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <div className="flex-between">
          <div className="stack-sm">
            <p className="support-text">
              Join teams automating performance creative for social. AdGen is ready
              for growth marketers, agencies, and in-house studios.
            </p>
          </div>
          <Link className="btn-primary" href="/create">
            Create your first ad
          </Link>
        </div>

        <footer className="footer flex-between">
          <span>© {new Date().getFullYear()} AdGen Labs, Inc.</span>
          <div className="pill-group">
            <Link className="link-muted" href="/create">
              Generate now
            </Link>
            <Link className="link-muted" href="https://github.com" target="_blank">
              SDK docs
            </Link>
          </div>
        </footer>
      </section>
    </main>
  );
}
