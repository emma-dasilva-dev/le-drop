import { timeParts } from '../lib/drop';

export function Countdown({ seconds }: { seconds: number }) {
  const parts = timeParts(seconds);
  const labels = ['h', 'min', 's'];
  const imminent = seconds > 0 && seconds <= 10;
  const urgent = seconds > 0 && seconds <= 3;
  return (
    <div className={`countdown${imminent ? ' countdown--imminent' : ''}${urgent ? ' countdown--urgent' : ''}${seconds === 2 ? ' countdown--warning' : ''}${seconds === 1 ? ' countdown--final' : ''}`} role="timer" aria-live="off"
      aria-label={`${parts[0]} heures, ${parts[1]} minutes et ${parts[2]} secondes`}>
      {parts.map((value, index) => (
        <div className="time-unit" key={labels[index]} aria-hidden="true">
          <span className="time-value" key={imminent && index === 2 ? value : labels[index]}>{value}</span>
          <span className="time-label">{labels[index]}</span>
        </div>
      ))}
    </div>
  );
}
