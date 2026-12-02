import { useEffect, useRef, useState } from "react"

const GAMES = [
  "TUTTI FRUTTI",
  "GENERALA",
  "QUIÉN SOY",
  "BOMBA",
  "GARTIC PHONE",
  "EL IMPOSTOR",
]

const SEGMENT_COLORS = [
  "#FFA8E0",
  "#FFD93B",
  "#5BB5FF",
  "#9BEA2B",
  "#FF3B4A",
  "#C8A4FF",
]

type Screen = "home" | "wheel"

function Alien({
  size = "hero",
  happy = false,
}: {
  size?: "hero" | "small" | "peek"
  happy?: boolean
}) {
  return (
    <div className={`alien alien--${size} ${happy ? "alien--happy" : ""}`} aria-hidden="true">
      <div className="alien-antenna alien-antenna--left"><span /></div>
      <div className="alien-antenna alien-antenna--right"><span /></div>
      <div className="alien-body">
        <div className="alien-head">
          <span className="alien-eye alien-eye--left"><i /></span>
          <span className="alien-eye alien-eye--right"><i /></span>
          {happy && <span className="alien-smile" />}
        </div>
        <span className="alien-arm alien-arm--left" />
        <span className="alien-arm alien-arm--right" />
        <div className="alien-torso">
          <span className="alien-belly-glow" />
          <span className="alien-foot alien-foot--left" />
          <span className="alien-foot alien-foot--right" />
        </div>
      </div>
    </div>
  )
}

function Star({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 3l8 20 21 9-21 8-8 21-8-21-21-8 21-9z" />
    </svg>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home")
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ x: 0, rotation: 0 })
  const rotationRef = useRef(0)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    rotationRef.current = rotation
  }, [rotation])

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const spin = () => {
    if (spinning) return

    const selected = Math.floor(Math.random() * GAMES.length)
    const current = ((rotationRef.current % 360) + 360) % 360
    const target = (360 - selected * 60) % 360
    const distance = ((target - current + 360) % 360) + (5 + Math.floor(Math.random() * 3)) * 360
    const nextRotation = rotationRef.current + distance

    setWinner(null)
    setDragging(false)
    setSpinning(true)
    setRotation(nextRotation)

    timerRef.current = window.setTimeout(() => {
      setSpinning(false)
      setWinner(selected)
    }, 4300)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (spinning) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = { x: event.clientX, rotation: rotationRef.current }
    setDragging(true)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || spinning) return
    const distance = event.clientX - dragStart.current.x
    setRotation(dragStart.current.rotation + distance * 1.35)
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || spinning) return
    const travelled = Math.abs(event.clientX - dragStart.current.x)
    setDragging(false)
    if (travelled > 10) spin()
  }

  return (
    <main className="app-shell">
      <div className="sky-glow" />
      <div className="cloud cloud--one" />
      <div className="cloud cloud--two" />
      <div className="cloud cloud--three" />

      {screen === "home" ? (
        <section className="screen home-screen" aria-label="Inicio">
          <div className="top-pill">★ MODO AMIGUIS ★</div>

          <div className="floating-sticker sticker-dice" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="floating-sticker sticker-clover" aria-hidden="true">♣</div>
          <div className="floating-sticker sticker-heart" aria-hidden="true">♥</div>
          <Star className="deco-star deco-star--yellow" />
          <Star className="deco-star deco-star--pink" />

          <div className="title-wrap">
            <p className="tiny-label">TOCA TOCA...</p>
            <h1>
              LA SUERTE
              <span>ES LOCA</span>
            </h1>
          </div>

          <div className="mascot-stage">
            <div className="speech-bubble">¿QUÉ JUGAMOS<br />HOY?</div>
            <Alien />
          </div>

          <button className="console-button start-button" onClick={() => setScreen("wheel")}>
            <span>ARRANCAR</span>
            <i aria-hidden="true">▶</i>
          </button>
          <p className="home-hint">6 JUEGOS · 1 DESTINO</p>
        </section>
      ) : (
        <section className="screen wheel-screen" aria-label="Ruleta de juegos">
          <header className="wheel-header h-[70px] mb-[10px] mt-[10px]">
            <button className="mini-back" onClick={() => setScreen("home")} aria-label="Volver al inicio">‹</button>
            <div>
              <p>LA SUERTE ES LOCA</p>
              <h2>RULETA DE JUEGOS</h2>
            </div>
            <div className="status-dot" aria-label="Lista para jugar" />
          </header>

          <div className="wheel-main">
            <div className="wheel-caption pb-[10px] mt-[20px]">
              <span>★</span> TOCÁ O DESLIZÁ <span>★</span>
            </div>

            <div className="wheel-gadget">
              <div className="gadget-shine" />
              <div className="pointer">
                <div className="pointer-cap">LUCK</div>
                <div className="pointer-tip" />
              </div>
              <div
                className={`wheel ${spinning ? "wheel--spinning" : ""} ${dragging ? "wheel--dragging" : ""}`}
                style={{
                  transform: `rotate(${rotation}deg)`,
                  background: `conic-gradient(from -30deg, ${SEGMENT_COLORS.map(
                    (color, index) => `${color} ${index * 60}deg ${(index + 1) * 60}deg`,
                  ).join(", ")})`,
                }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={() => setDragging(false)}
                role="slider"
                aria-label="Ruleta de juegos"
                aria-valuetext={spinning ? "Girando" : "Lista para girar"}
                tabIndex={0}
              >
                {GAMES.map((game, index) => {
                  const angle = index * 60
                  return (
                    <div
                      className={`wheel-label wheel-label--${index}`}
                      style={{
                        transform: `rotate(${angle}deg) translateY(calc(var(--label-radius) * -1)) rotate(${-angle}deg)`,
                      }}
                      key={game}
                    >
                      {game}
                    </div>
                  )
                })}
                <div className="wheel-center">
                  <span>★</span>
                </div>
              </div>
              <span className="gadget-bolt gadget-bolt--one" aria-hidden="true" />
              <span className="gadget-bolt gadget-bolt--two" aria-hidden="true" />
              <span className="gadget-bolt gadget-bolt--three" aria-hidden="true" />
              <span className="gadget-bolt gadget-bolt--four" aria-hidden="true" />
            </div>

            <button className="console-button spin-button mb-[10px] mt-[10px]" onClick={spin} disabled={spinning}>
              <span>{spinning ? "GIRANDO..." : "GIRAR"}</span>
              <i aria-hidden="true">{spinning ? "•••" : "↻"}</i>
            </button>
          </div>

          {winner !== null && (
            <div className="result-overlay" role="dialog" aria-modal="true" aria-labelledby="result-title">
              <div className="confetti confetti--one" />
              <div className="confetti confetti--two" />
              <div className="confetti confetti--three" />
              <Star className="result-star result-star--one" />
              <Star className="result-star result-star--two" />
              <div className="result-card">
                <div className="clip">
                  <span />
                </div>
                <div className="result-inner">
                  <div className="winner-alien"><Alien size="small" happy /></div>
                  <p>HOY JUGAMOS A…</p>
                  <h3 id="result-title">{GAMES[winner]}</h3>
                  <div className="result-stars">✦ ★ ✦</div>
                  <button className="console-button again-button" onClick={() => setWinner(null)}>
                    <span>OTRA VEZ</span>
                    <i aria-hidden="true">↻</i>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  )
}
