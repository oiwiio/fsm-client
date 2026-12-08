import { ApiError, ProcessState, Schema } from "./types";
import * as mock from "./mock";

const BASE: string = import.meta.env.VITE_API_URL ?? "";
export const USE_MOCK: boolean = import.meta.env.VITE_USE_MOCK === "true";

interface RawState {
  state: string | number;
  events?: { event: string; target: string | number }[];
}

function toState(raw: RawState): ProcessState {
  return {
    stateId: String(raw.state),
    events: (raw.events ?? []).map((e) => ({ name: String(e.event), target: String(e.target) })),
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError(0, "Нет связи с сервером. Проверьте подключение и повторите попытку.");
  }

  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* ответ не JSON */
  }
  if (body === null || typeof body !== "object") {
    throw new ApiError(res.status, `Сервер вернул неожиданный ответ (HTTP ${res.status}).`);
  }

  const data = body as { ok?: boolean; error?: string };
  // Важно: бэк сообщает о недопустимом событии со статусом 200 и ok:false,
  // поэтому одной проверки res.ok недостаточно.
  if (!res.ok || data.ok === false) {
    throw new ApiError(res.status, data.error ?? `Ошибка сервера (HTTP ${res.status}).`);
  }
  return body as T;
}

export async function startProcess(): Promise<{ sessionId: string; state: ProcessState }> {
  if (USE_MOCK) return mock.start();
  const raw = await request<RawState & { sessionId: string }>("/api/start", { method: "POST" });
  return { sessionId: String(raw.sessionId), state: toState(raw) };
}

export async function getSession(id: string): Promise<ProcessState> {
  if (USE_MOCK) return mock.get(id);
  return toState(await request<RawState>(`/api/session/${encodeURIComponent(id)}`));
}

export async function sendEvent(id: string, event: string): Promise<ProcessState> {
  if (USE_MOCK) return mock.send(id, event);
  const raw = await request<RawState>("/api/event", {
    method: "POST",
    body: JSON.stringify({ sessionId: id, event }),
  });
  return toState(raw);
}

/** Схема, по которой живёт именно этот процесс (демонстрация «душителя»). */
export async function getSessionSchema(id: string): Promise<Schema> {
  if (USE_MOCK) return mock.schema(id);
  const raw = await request<{ schema?: Schema }>(`/api/session/${encodeURIComponent(id)}/schema`);
  if (!raw.schema) throw new ApiError(200, "В ответе нет схемы.");
  return raw.schema;
}
