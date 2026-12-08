import { HistoryItem } from "../hooks/useProcess";

export function HistoryList({ items }: { items: HistoryItem[] }) {
  return (
    <section aria-labelledby="history-title" className="panel">
      <h2 id="history-title" className="label">История событий</h2>
      {items.length === 0 ? (
        <p className="empty">Событий пока не отправляли.</p>
      ) : (
        <ol className="history">
          {items.map((h) => (
            <li key={h.id} className={h.to === undefined ? "rejected" : "accepted"}>
              <strong>{h.event}</strong>
              {h.to !== undefined ? (
                <span>
                  {" "}
                  {h.from} → {h.to}
                </span>
              ) : (
                <span> отклонено в состоянии {h.from}</span>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
