# Deutsch mit Spaß und Quatsch

## Локальный запуск

```sh
npm ci
npm run dev
```

Сайт открывается на `http://localhost:3000`.

## Контакты

Создайте `.env` в корне проекта по образцу `.env.example`:

```dotenv
TELEGRAM_USERNAME=your_telegram_username
CONTACT_EMAIL=your@gmail.com
APP_URL=http://localhost:3000
```

В `TELEGRAM_USERNAME` укажите имя пользователя Telegram (можно с `@`), в `CONTACT_EMAIL` — адрес почты. 

Если есть `.env.local`, его значения приоритетнее `.env`. Переменные, заданные при запуске процесса или в настройках хостинга, имеют наивысший приоритет. На клиент передаются только две публичные ссылки, остальные переменные остаются на сервере. Настройки запуска, например `PORT`, требуют перезапуска сервера.

## Озвучка

На сайте два немецких голоса Piper: Kerstin (женский, low) и Thorsten (мужской, high). Все кнопки воспроизводят готовые MP3 из `public/audio/de/`.

Готовые записи и каталог `src/data/speechManifest.ts` включены в проект и попадают в обычную сборку. Для генерации новых или изменённых фрагментов на компьютере автора нужны Python 3.12, uv и ffmpeg:

```sh
UV_CACHE_DIR=.local/tts/cache uv venv --python 3.12 .local/tts/venv
UV_CACHE_DIR=.local/tts/cache uv pip install --python .local/tts/venv/bin/python -r tools/tts-pilot/requirements-site.txt
.local/tts/venv/bin/python tools/tts-pilot/run.py download --engine piper
npm run audio:generate
```

Интернет используется при установке библиотек и первой загрузке весов. Генерация работает локально. Скрипт собирает тексты из данных и вызовов `speakGerman()`, включая вычисляемые фразы учебника. Новый неизвестный способ формирования текста вызывает ошибку экспорта, чтобы его можно было включить в каталог. Уже существующие записи не генерируются повторно. После изменения текста выполните `npm run audio:generate`, затем обычную сборку сайта.

Карточки выбранных моделей и сведения об источниках находятся в `public/audio/de/ATTRIBUTION.txt`; локальные веса и рабочие окружения — в игнорируемой папке `.local/tts/`. Исторические сравнения дополнительных голосов описаны в `tools/tts-pilot/README.md`.

## Проверки и сборка

```sh
npm run test:audio
npm run test:contacts
npx tsc --noEmit
npm run build
npm start
```

Для запуска production-сборки установите `NODE_ENV=production`. Обработчик `/api/tts` для совместимости также выдаёт готовые записи. `/api/health` сообщает `tts: "piper"` и два выбранных голоса.
