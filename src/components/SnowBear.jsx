import { useRef, useState } from 'react';

export default function SnowBear() {
  const bearRef = useRef(null);
  const dragRef = useRef(null);
  const [position, setPosition] = useState(null);

  const startDrag = (event) => {
    if (event.button !== 0) return;
    const bounds = bearRef.current.parentElement.getBoundingClientRect();
    const current = bearRef.current.getBoundingClientRect();
    dragRef.current = {
      offsetX: event.clientX - current.left,
      offsetY: event.clientY - current.top,
      bounds,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const moveDrag = (event) => {
    if (!dragRef.current || !bearRef.current) return;
    const { bounds, offsetX, offsetY } = dragRef.current;
    const width = bearRef.current.offsetWidth;
    const height = bearRef.current.offsetHeight;
    setPosition({
      x: Math.max(0, Math.min(bounds.width - width, event.clientX - bounds.left - offsetX)),
      y: Math.max(0, Math.min(bounds.height - height, event.clientY - bounds.top - offsetY)),
    });
  };

  const stopDrag = () => { dragRef.current = null; };

  return (
    <div className="footer-snowbank" aria-hidden="true">
      <div
        ref={bearRef}
        className={`snow-bear${dragRef.current ? ' is-dragging' : ''}`}
        style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        title="Drag the snow bear"
      >
        <svg viewBox="0 0 120 128" role="img" aria-label="Small white teddy bear made of snow">
          <ellipse cx="61" cy="118" rx="44" ry="8" fill="#1a0a0d" opacity=".2" />
          <circle cx="34" cy="24" r="13" fill="#fff" stroke="#d9d5d0" strokeWidth="2" />
          <circle cx="87" cy="24" r="13" fill="#fff" stroke="#d9d5d0" strokeWidth="2" />
          <ellipse cx="60" cy="78" rx="35" ry="39" fill="#fff" stroke="#d9d5d0" strokeWidth="2" />
          <circle cx="60" cy="39" r="30" fill="#fff" stroke="#d9d5d0" strokeWidth="2" />
          <ellipse cx="31" cy="76" rx="11" ry="19" fill="#fff" stroke="#d9d5d0" strokeWidth="2" transform="rotate(-23 31 76)" />
          <ellipse cx="89" cy="76" rx="11" ry="19" fill="#fff" stroke="#d9d5d0" strokeWidth="2" transform="rotate(23 89 76)" />
          <ellipse cx="43" cy="108" rx="16" ry="10" fill="#fff" stroke="#d9d5d0" strokeWidth="2" />
          <ellipse cx="77" cy="108" rx="16" ry="10" fill="#fff" stroke="#d9d5d0" strokeWidth="2" />
          <ellipse cx="60" cy="48" rx="13" ry="9" fill="#f3e9dc" />
          <circle cx="49" cy="37" r="2.2" fill="#1a0a0d" />
          <circle cx="71" cy="37" r="2.2" fill="#1a0a0d" />
          <path d="M57 46q3-4 6 0l-3 3z" fill="#6b1022" />
          <path d="M57 52q3 4 6 0" fill="none" stroke="#1a0a0d" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M42 62q18 10 36 0" fill="none" stroke="#e8c468" strokeWidth="6" strokeLinecap="round" />
          <circle cx="60" cy="70" r="3" fill="#6b1022" />
          <circle cx="60" cy="84" r="3" fill="#6b1022" />
          <circle cx="60" cy="98" r="3" fill="#6b1022" />
          <path d="M24 18q10-13 20 0M76 18q10-13 20 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".9" />
        </svg>
      </div>
    </div>
  );
}
