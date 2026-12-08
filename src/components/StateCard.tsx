import { ProcessState } from "../api/types";

interface Props {
  state: ProcessState;
  disabled: boolean;
  onPick: (event: string) => void;
}

export function StateCard({ state, disabled, onPick }: Props) {
  return (
    <section aria-labelledby="state-title" className="panel">
      <h2 id="state-title" className="label">Текущее состояние</h2>
      <p className="state-id" data-long={state.stateId.length > 6}>
        {state.stateId}
      </p>

      <h3 className="label">Допустимые события</h3>
      {state.events.length === 0 ? (
        <p className="empty">Из этого состояния нет переходов: процесс завершён.</p>
      ) : (
        <ul className="edges">
          {state.events.map((e, i) => (
            <li key={`${e.name}-${i}`}>
              <button type="button" className="edge" disabled={disabled} onClick={() => onPick(e.name)}>
                <span className="edge-name">{e.name}</span>
                <span className="edge-line" aria-hidden="true" />
                <span className="edge-target">
                  <span className="sr-only">переход в состояние </span>
                  {e.target}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
