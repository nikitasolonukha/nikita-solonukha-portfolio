# Карта портфолио Никиты Солонухи: что где лежит

Три разных варианта сайта. Не путать.

| # | Вариант | Технологии | Папка на ПК | GitHub | Vercel-проект | Адрес |
|---|---|---|---|---|---|---|
| 1 | **ОСНОВНОЙ** (продакшен) | статический HTML | `~/Desktop/мой новый сайт` (Mac), раньше `Рабочий стол\мой новый сайт` (Windows) | `nikitasolonukha/nikita-solonukha-portfolio` | `nikita-solonukha-portfolio` | **solonflowai.ru** и nikita-solonukha-portfolio.vercel.app |
| 2 | Старый React | React + Vite | папка `nikita-solonukha---digital-transformation (2)` на рабочем столе, ветка `master` | `nikitasolonukha/solonflowai-portfolio` | `solonflowai-portfolio` | только vercel.app-адрес проекта (домен перенесён на вариант 1) |
| 3 | Эксперимент Jack-style | React + Vite | папка `nikita-solonukha---digital-transformation (2)` на рабочем столе, ветка `experiment/jack-style` | `nikitasolonukha/portfolio-v3-react-jack-style` (ветка `main` = эта ветка) | не задеплоен | только локально (`npm run dev`) |

## Правила
- Правки основного сайта делать ТОЛЬКО здесь. `.vercel/project.json` (если есть) привязан к `nikita-solonukha-portfolio`.
- Деплой: Vercel привязан к GitHub. **Push в `main` = прод.** Ветка = preview. `vercel --prod` не запускать (дубль деплоя). Vercel сам запускает `node scripts/build-vercel.mjs` и раздаёт `dist/`.
- Работать в ветке, в `main` мержить только после «да» владельца.
- Сайт из России открывается не у всех (IP Vercel режут часть провайдеров) — планируется переезд на российский хостинг.
- Папка `nikita-solonukha---digital-transformation (2)` — React-версии (2 и 3). На прод-домен они НЕ влияют; её `.vercel` привязан к `solonflowai-portfolio`. Откат эксперимента там: `git checkout master`.
- Домен solonflowai.ru куплен на Beget, DNS управляется там. Корень → A 216.198.79.1 (Vercel). `www` тоже должен вести на Vercel (A 216.198.79.1), иначе www.solonflowai.ru не открывается.
- Канонический адрес: https://solonflowai.ru. Сборка заменяет github.io- и vercel.app-адреса на него и кладёт в `dist/` robots.txt и sitemap.xml.
- Исходная копия статики осталась в `Documents\Codex\2026-09-20\files-pasted-by-the-user-full\outputs\nikita-solonukha-portfolio-public` — не использовать, рабочая версия теперь в «мой новый сайт».

## Проверка
- Сборка: `node scripts/build-vercel.mjs` (последняя строка `Vercel export: ...`).
- Затем проверить, что в `dist/` есть robots.txt и sitemap.xml, и при необходимости прогнать `scripts/qa-*.cjs`.
