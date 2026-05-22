# Лабораторна робота №5

**Виконав:** Герасимчук Владислав, ВТ-24-1

## Тема роботи

Docker для Node.js REST API.

## Що зроблено

У лабораторній роботі створено REST API на Node.js, Express, TypeScript та MongoDB.

Для контейнеризації проєкту додано:

- `Dockerfile` з multi-stage build;
- `.dockerignore`;
- `compose.yaml` для запуску API разом з MongoDB;
- healthcheck для перевірки стану застосунку.

У Docker Compose налаштовано два сервіси:

- `app` - Node.js/Express застосунок;
- `mongo` - база даних MongoDB.

## Як запустити проєкт

Перед запуском потрібно встановити та запустити Docker Desktop.

У кореневій папці проєкту виконати команду:

```bash
docker compose up --build
```

Після запуску застосунок буде доступний за адресами:

```text
http://localhost:3000/api/routes
http://localhost:3000/api-docs
http://localhost:3000/health
```

## Зупинка проєкту

Для зупинки контейнерів виконати:

```bash
docker compose down
```
