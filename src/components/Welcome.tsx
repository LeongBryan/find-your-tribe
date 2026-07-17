interface WelcomeProps {
  onStart: () => void
}

export function Welcome({ onStart }: WelcomeProps) {
  return (
    <main className="screen welcome" aria-labelledby="welcome-title">
      <div className="welcome__content">
        <p className="welcome__eyebrow">An extremely scientific experiment</p>
        <h1 id="welcome-title" className="welcome__title">
          Find Your Colour
        </h1>
        <p className="welcome__lede">
          Answer ten extremely scientific questions to discover how the
          algorithm has grouped you.
        </p>
        <button type="button" className="btn btn--primary btn--jumbo" onClick={onStart}>
          Start
        </button>
      </div>
    </main>
  )
}
