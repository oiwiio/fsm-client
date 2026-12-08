import { FormEvent, useState } from "react";

interface Props {
  disabled: boolean;
  onSend: (event: string) => Promise<boolean>;
}

export function EventForm({ disabled, onSend }: Props) {
  const [value, setValue] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const accepted = await onSend(value);
    if (accepted) setValue(""); // при ошибке оставляем текст, чтобы его можно было поправить
  }

  return (
    <form className="panel" onSubmit={submit}>
      <label htmlFor="custom-event" className="label">Своё событие</label>
      <p className="hint">Подойдёт любое имя, в том числе недопустимое: сервер ответит ошибкой.</p>
      <div className="row">
        <input
          id="custom-event"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder="например, login"
        />
        <button type="submit" className="primary" disabled={disabled || !value.trim()}>
          Отправить
        </button>
      </div>
    </form>
  );
}
