import { timeParts } from '../lib/drop';

export function Countdown({ seconds }: { seconds: number }) {
  const parts = timeParts(seconds);
  const labels = ['h', 'min', 's'];
  return (
    <div className="countdown" role="timer" aria-live="off"
      aria-label={`${parts[0]} heures, ${parts[1]} minutes et ${parts[2]} secondes`}>
      {parts.map((value, index) => (
        <div className="time-unit" key={labels[index]} aria-hidden="true">
          <span className="time-value">{value}</span>
          <span className="time-label">{labels[index]}</span>
        </div>
      ))}
    </div>
  );
}
