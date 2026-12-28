import { daysLeftLabel } from './daysLeft'
import { weekRangeLabel } from './weekLabel'

function PulseMark() {
  return (
    <span className="pulse-mark" aria-hidden="true">
      <span className="pulse-ring pulse-ring-outer" />
      <span className="pulse-ring pulse-ring-inner" />
      <span className="pulse-dot" />
    </span>
  )
}

function EmptyIllustration() {
  return (
    <div className="empty-illustration" aria-hidden="true">
      <span className="orbit orbit-one" />
      <span className="orbit orbit-two" />
      <span className="orbit orbit-three" />
      <span className="orbit-core" />
      <span className="spark spark-one" />
      <span className="spark spark-two" />
      <span className="spark spark-three" />
    </div>
  )
}

export default function App() {
  return (
    <div className="app">
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="/" aria-label="Pulse home">
            <PulseMark />
            <span className="brand-name">Pulse</span>
          </a>

          <div className="header-meta">
            <span className="fixture-badge">
              <span className="fixture-dot" />
              SDLC workflow fixture
            </span>
            <span className="week-label">{`This week \u00B7 ${weekRangeLabel(new Date())}`}</span>
            <span className="days-left-pill">{daysLeftLabel(new Date())}</span>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Team status / one calm place</p>
            <h1 id="hero-title">
              Everyone knows
              <span> what&apos;s moving.</span>
            </h1>
            <p className="lede">
              A lightweight status board for today&apos;s work, the blockers
              that need a nudge, and what comes next. No ceremony, no status
              meeting.
            </p>

            <ul className="principles" aria-label="How Pulse works">
              <li>
                <span>Today</span>
                The one thing that matters now.
              </li>
              <li>
                <span>Blockers</span>
                Named early, owned by someone.
              </li>
              <li>
                <span>Next</span>
                The hand-off, before it becomes a surprise.
              </li>
            </ul>
          </div>

          <aside className="glance-card" aria-label="This week at a glance">
            <div className="glance-heading">
              <span>This week at a glance</span>
              <span className="live-pill">quiet</span>
            </div>
            <div className="glance-rows">
              <div>
                <span className="glance-label">Updates</span>
                <strong>0</strong>
              </div>
              <div>
                <span className="glance-label">Blockers</span>
                <strong>0</strong>
              </div>
              <div>
                <span className="glance-label">Shipped</span>
                <strong>—</strong>
              </div>
            </div>
            <div className="signal-line" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <p className="glance-note">
              The first check-in will start the feed.
            </p>
          </aside>
        </section>

        <section className="feed" aria-labelledby="feed-title">
          <div className="feed-heading">
            <div>
              <p className="eyebrow">The feed</p>
              <h2 id="feed-title">Today, in the open.</h2>
            </div>
            <span className="feed-count">0 updates</span>
          </div>

          <div className="empty-panel">
            <EmptyIllustration />
            <div className="empty-copy">
              <h3>No updates yet</h3>
              <p>
                Pulse is quiet. When the team checks in, their day lands here:
                what moved, what is stuck, and what is next.
              </p>
              <span className="empty-hint">
                The first change adds the composer and the feed.
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Pulse · a small team status board</span>
          <span>v0.1 shell · fixture for the AI SDLC workflow lab</span>
        </div>
      </footer>
    </div>
  )
}
