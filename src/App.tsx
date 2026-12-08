import { USE_MOCK } from "./api/client";
import { EventForm } from "./components/EventForm";
import { HistoryList } from "./components/HistoryList";
import { SchemaPanel } from "./components/SchemaPanel";
import { StateCard } from "./components/StateCard";
import { useProcess } from "./hooks/useProcess";

export default function App() {
  const p = useProcess();
  const busy = p.loading || p.sending;

  return (
    <div className="page">
      <header className="top">
        <h1>Клиент стейт-машины</h1>
        <div className="session">
          {p.sessionId && (
            <span title={p.sessionId}>Процесс {p.sessionId.slice(0, 8)}</span>
          )}
          <button type="button" onClick={p.startNew} disabled={busy}>
            Начать новый процесс
          </button>
        </div>
      </header>

      {USE_MOCK && <p className="mock">Включён мок: сервер не используется.</p>}

      {p.error && (
        <div role="alert" className="error">
          {p.error}
        </div>
      )}

      {!p.state ? (
        <section className="panel">
          {p.loading ? (
            <p className="empty">Запускаем процесс…</p>
          ) : (
            <button type="button" className="primary" onClick={p.connect}>
              Повторить подключение
            </button>
          )}
        </section>
      ) : (
        <main className="grid">
          <div className="col">
            <StateCard state={p.state} disabled={busy} onPick={(e) => void p.send(e)} />
            <EventForm disabled={busy} onSend={p.send} />
          </div>
          <div className="col">
            <HistoryList items={p.history} />
            <SchemaPanel schema={p.schema} current={p.state.stateId} />
          </div>
        </main>
      )}
    </div>
  );
}
