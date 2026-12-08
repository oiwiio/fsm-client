// Внутренние типы приложения.

export interface EventOption {
  name: string;
  target: string;
}

export interface ProcessState {
  stateId: string;
  events: EventOption[];
}

/** { "1": { "login": "2" }, "2": { "logout": "1", "pay": "3" } } */
export type Schema = Record<string, Record<string, string>>;

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}
