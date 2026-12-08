import { useCallback, useEffect, useRef, useState } from "react";
import { getSession, getSessionSchema, sendEvent, startProcess } from "../api/client";
import { ApiError, ProcessState, Schema } from "../api/types";

const STORAGE_KEY = "fsm.sessionId";

export interface HistoryItem {
  id: number;
  event: string;
  from: string;
  to?: string;      // есть только у принятых событий
  message?: string; // есть только у отклонённых
}

const messageOf = (e: unknown) => (e instanceof Error ? e.message : "Неизвестная ошибка");

export function useProcess() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [state, setState] = useState<ProcessState | null>(null);
  const [schema, setSchema] = useState<Schema | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const booted = useRef(false);
  const counter = useRef(0);

  const loadSchema = useCallback(async (id: string) => {
    try {
      setSchema(await getSessionSchema(id));
    } catch {
      setSchema(null); // схема — вспомогательная, её отсутствие не ломает работу
    }
  }, []);

  /** Новый процесс по актуальной схеме. */
  const startNew = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { sessionId: id, state: s } = await startProcess();
      localStorage.setItem(STORAGE_KEY, id);
      setSessionId(id);
      setState(s);
      setHistory([]);
      setSchema(null);
      void loadSchema(id);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
    }
  }, [loadSchema]);

  /** Восстановить процесс из localStorage (F5) или начать новый. */
  const connect = useCallback(async () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return startNew();

    setLoading(true);
    setError(null);
    try {
      const s = await getSession(saved);
      setSessionId(saved);
      setState(s);
      void loadSchema(saved);
      setLoading(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        return startNew(); // сессия на сервере исчезла: начинаем заново
      }
      setError(messageOf(e));
      setLoading(false);
    }
  }, [loadSchema, startNew]);

  useEffect(() => {
    if (booted.current) return; // защита от двойного запуска эффекта в StrictMode
    booted.current = true;
    void connect();
  }, [connect]);

  /** Возвращает true, если сервер принял событие. */
  const send = useCallback(
    async (raw: string): Promise<boolean> => {
      const event = raw.trim();
      if (!event || !sessionId || !state || sending) return false;

      setSending(true);
      setError(null);
      const from = state.stateId;
      const id = ++counter.current;
      try {
        const next = await sendEvent(sessionId, event);
        setState(next);
        setHistory((h) => [{ id, event, from, to: next.stateId }, ...h]);
        return true;
      } catch (e) {
        const message = messageOf(e);
        setError(message);
        setHistory((h) => [{ id, event, from, message }, ...h]); // состояние на экране не меняем
        return false;
      } finally {
        setSending(false);
      }
    },
    [sessionId, state, sending],
  );

  return { sessionId, state, schema, history, error, loading, sending, send, startNew, connect };
}
