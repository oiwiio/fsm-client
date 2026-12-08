// Запасной вариант без сервера: VITE_USE_MOCK=true. Повторяет поведение реального бэка,
// включая «недопустимое событие = HTTP 200 + ok:false» (здесь это ApiError со статусом 200).

import { ApiError, ProcessState, Schema } from "./types";

const SCHEMA: Schema = {
  "1": { login: "2" },
  "2": { logout: "1", pay: "3" },
  "3": { finish: "1" },
};

const KEY = "fsm.mock.sessions";
const load = (): Record<string, string> => JSON.parse(localStorage.getItem(KEY) ?? "{}");
const save = (s: Record<string, string>) => localStorage.setItem(KEY, JSON.stringify(s));
const pause = () => new Promise((r) => setTimeout(r, 150));

const view = (stateId: string): ProcessState => ({
  stateId,
  events: Object.entries(SCHEMA[stateId]).map(([name, target]) => ({ name, target })),
});

export async function start() {
  await pause();
  const sessionId = crypto.randomUUID();
  save({ ...load(), [sessionId]: "1" });
  return { sessionId, state: view("1") };
}

export async function get(id: string) {
  await pause();
  const current = load()[id];
  if (!current) throw new ApiError(404, "Сессия не найдена");
  return view(current);
}

export async function send(id: string, event: string) {
  await pause();
  const sessions = load();
  const current = sessions[id];
  if (!current) throw new ApiError(404, "Сессия не найдена");
  const target = SCHEMA[current][event];
  if (!target) throw new ApiError(200, `Событие ${event} недопустимо в состоянии ${current}`);
  save({ ...sessions, [id]: target });
  return view(target);
}

export async function schema(id: string): Promise<Schema> {
  await pause();
  if (!load()[id]) throw new ApiError(404, "Сессия не найдена");
  return SCHEMA;
}
