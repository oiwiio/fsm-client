import { Schema } from "../api/types";

interface Props {
  schema: Schema | null;
  current: string;
}

/** Схема, по которой живёт этот процесс. У процессов, запущенных до обновления схемы, она старая. */
export function SchemaPanel({ schema, current }: Props) {
  if (!schema) return null;
  return (
    <details className="panel schema">
      <summary className="label">Схема этого процесса</summary>
      <dl>
        {Object.entries(schema).map(([id, events]) => (
          <div key={id} className={id === current ? "current" : undefined}>
            <dt>Состояние {id}</dt>
            <dd>
              {Object.keys(events).length === 0
                ? "переходов нет"
                : Object.entries(events)
                    .map(([name, target]) => `${name} → ${target}`)
                    .join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
