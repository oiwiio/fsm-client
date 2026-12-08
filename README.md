# Клиент стейт-машины (React + TypeScript + Vite)

```bash
npm install
cp .env.example .env     # (Windows: copy .env.example .env)
npm run dev              # http://localhost:5173
```

- Запросы `/api/*` в dev проксируются на бэкенд (см. `vite.config.ts`), CORS не мешает.
- `VITE_USE_MOCK=true` в `.env` включает встроенный мок на случай, если сервер недоступен.
- Всё, что связано с форматом бэка, лежит в `src/api/client.ts`.
- `sessionId` хранится в `localStorage`, поэтому по F5 процесс восстанавливается.
- Админские ручки (`/api/admin/*`, `/api/schema/reload`) в клиент не включены.

## Сборка
`npm run build` → `dist/`. Без dev-прокси укажите `VITE_API_URL` с адресом бэкенда
(тогда на бэке должен быть включён CORS для вашего origin).
