import type { ControlHint as ControlHintData } from '../../registry/types';

export function ControlHint({ controls }: { controls: readonly ControlHintData[] }) {
  if (controls.length === 0) return null;
  return (
    <ul className="control-hints" aria-label="Kontrol">
      {controls.map((hint) => (
        <li key={hint.action} className="control-hint">
          <span className="control-action">{hint.action}</span>
          <span className="control-keys">
            {hint.keys.map((key) => (
              <kbd key={key} className="kbd">
                {key}
              </kbd>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}
