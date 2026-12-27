import { useEffect, useState } from 'react';
import { ArrowUpRight, Sparkles, X } from 'lucide-react';

const SESSION_KEY = 'portfolio-new-year-wish-dismissed';

function fireworks() {
  return Array.from({ length: 7 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 7;
    return {
      x: `${50 + Math.cos(angle) * 38}%`,
      y: `${50 + Math.sin(angle) * 38}%`,
      delay: `${(index % 4) * -0.42}s`,
      color: ['#e8c468', '#ff7a45', '#fff', '#f3e9dc'][index % 4],
    };
  });
}

const bursts = [
  { className: 'wish-burst wish-burst--one', dots: fireworks() },
  { className: 'wish-burst wish-burst--two', dots: fireworks() },
  { className: 'wish-burst wish-burst--three', dots: fireworks() },
];
const snow = Array.from({ length: 34 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  delay: `${-((index * 0.73) % 12)}s`,
  duration: `${8 + ((index * 7) % 9)}s`,
  size: `${2 + (index % 4)}px`,
  opacity: 0.32 + (index % 5) * 0.1,
}));

export default function NewYearWish() {
  const [open, setOpen] = useState(() => {
    try { return window.sessionStorage.getItem(SESSION_KEY) !== 'true'; } catch { return true; }
  });

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.classList.add('new-year-open');
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.classList.remove('new-year-open');
    };
  }, [open]);

  const dismiss = () => {
    try { window.sessionStorage.setItem(SESSION_KEY, 'true'); } catch { /* Storage may be unavailable. */ }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="new-year-backdrop" role="presentation">
      <section className="new-year-card" role="dialog" aria-modal="true" aria-labelledby="new-year-title" aria-describedby="new-year-message">
        <div className="wish-sky" aria-hidden="true">
          <div className="wish-snowfall">
            {snow.map((flake, index) => (
              <i key={index} style={{ '--left': flake.left, '--delay': flake.delay, '--duration': flake.duration, '--size': flake.size, '--flake-opacity': flake.opacity }} />
            ))}
          </div>
          {bursts.map((burst) => (
            <div className={burst.className} key={burst.className}>
              {burst.dots.map((dot, index) => (
                <i key={index} style={{ '--x': dot.x, '--y': dot.y, '--delay': dot.delay, '--spark': dot.color }} />
              ))}
            </div>
          ))}
          <span className="wish-star wish-star--a">✦</span>
          <span className="wish-star wish-star--b">✧</span>
          <span className="wish-star wish-star--c">✦</span>
        </div>
        <button className="new-year-close" type="button" onClick={dismiss} aria-label="Close New Year greeting">
          <X size={21} />
        </button>

        <div className="new-year-content">
          <div className="wish-eyebrow"><Sparkles size={15} /> A FRESH PAGE // 2027</div>
          <p className="wish-kicker">Here’s to the next big thing</p>
          <h2 id="new-year-title">HAPPY<br /><span>NEW YEAR</span></h2>
          <div className="wish-rule"><span /></div>
          <p id="new-year-message" className="wish-message">
            May 2027 bring you good health, deep breaths, loud laughter, and more time with the people who make life feel like home. May kind people find their way to you, small wins brighten ordinary days, and the hard days always make room for a fresh start.
          </p>
          <div className="wish-promises" aria-label="Wishes for the year ahead">
            <span><b>01</b> More joy in the everyday</span>
            <span><b>02</b> Big ideas, made real</span>
            <span><b>03</b> Good people by your side</span>
          </div>
          <p className="wish-message wish-message--second">
            Here’s to brave new beginnings, unexpected opportunities, cozy celebrations, and projects that make a difference. Whatever you’re wishing for, I hope this year brings you closer to it — one bright step at a time.
          </p>
          <a className="wish-invite" href="#contact" onClick={dismiss}>
            What would you like us to build this year?
            <ArrowUpRight size={18} />
          </a>
          <p className="wish-signoff">Wishing you a bright start — <strong>Sarthak</strong></p>
        </div>
        <div className="wish-bottom-line" aria-hidden="true">MAKE IT MATTER <span>✳</span> MAKE IT REAL</div>
      </section>
    </div>
  );
}
