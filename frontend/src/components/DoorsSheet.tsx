import { useEffect, useRef } from 'react';
import { Lock, X } from 'lucide-react';
import { getDoors } from '../lib/drop';
import './DoorsSheet.css';

type DoorsSheetProps = {
  visible: boolean;
  currentDay: number;
  dropOpen: boolean;
  ended?: boolean;
  onSelect: (day: number) => void;
  onDismiss: () => void;
};

export function DoorsSheet({ visible, currentDay, dropOpen, ended = false, onSelect, onDismiss }: DoorsSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const doors = getDoors(currentDay, dropOpen, ended);
  // Feature today's door first, then show the remaining dates in order.
  const ordered = ended ? doors : [...doors.filter(door => door.day === currentDay), ...doors.filter(door => door.day !== currentDay)];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !visible) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const trigger = document.activeElement;
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    titleRef.current?.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    return () => {
      dialog.close();
      root.style.overflow = previousOverflow;
      document.body.style.overflow = previousBodyOverflow;
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [visible]);

  return (
    <dialog
      ref={dialogRef}
      className="doors-sheet"
      aria-labelledby="doors-title"
      aria-describedby="doors-intro"
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) onDismiss();
      }}
    >
      <div className="doors-handle" aria-hidden="true" />
      <div className="doors-heading">
        <h2 id="doors-title" ref={titleRef} tabIndex={-1}>Les 21 portes</h2>
        <button className="doors-close" type="button" aria-label="Fermer les 21 portes" onClick={onDismiss}>
          <X size={24} strokeWidth={1.7} />
        </button>
      </div>
      <p id="doors-intro" className="doors-intro">Du 11 au 31 décembre, une par jour à midi.</p>
      <div className="doors-grid">
        {ordered.map(door => {
          const current = !ended && door.day === currentDay;
          const label = door.state === 'current-open' ? 'Disponible' :
            door.state === 'current-locked' ? 'Ouvre à midi' :
            door.state === 'past' ? 'À revoir' : 'Verrouillée';
          const name = `${door.date} décembre : ${label}`;
          return current ? (
            <button key={door.day} className="door-tile door-tile--current" type="button"
              aria-label={name} aria-current="date" onClick={() => onSelect(door.day)}>
              <span className="door-number">{door.date}</span>
              <span className="door-current-label">{label}</span>
            </button>
          ) : door.state === 'past' ? (
            <button key={door.day} className="door-tile door-tile--past" type="button"
              aria-label={name} onClick={() => onSelect(door.day)}>
              <span className="door-number">{door.date}</span>
              <span className="door-past-label">À revoir</span>
            </button>
          ) : (
            <div key={door.day} className={`door-tile door-tile--${door.state}`}
              role="group" aria-label={name}>
              <span className="door-number" aria-hidden="true">{door.date}</span>
              <Lock size={15} strokeWidth={1.6} aria-hidden="true" />
            </div>
          );
        })}
      </div>
    </dialog>
  );
}
