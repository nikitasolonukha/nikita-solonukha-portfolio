# Переезд solonflowai.ru на свой сервер

Сайт статический: сборка `node scripts/build-vercel.mjs` кладёт готовые файлы в `dist/`, сервер их просто отдаёт.

## 1. Сервер
VPS с Ubuntu 22.04/24.04, дата-центр в России, публичный IPv4, доступ root по SSH.

## 2. Первичная настройка (один раз)
```bash
# на своём компьютере: ключ, которым GitHub будет выкладывать сайт
ssh-keygen -t ed25519 -f ~/.ssh/solonflowai_deploy -N "" -C "github-deploy"
# копируем папку deploy на сервер и запускаем настройку
scp -r deploy root@IP:/root/
ssh root@IP 'bash /root/deploy/setup-server.sh "$(cat)" you@example.com' < ~/.ssh/solonflowai_deploy.pub
```
Скрипт ставит nginx, certbot, файрвол, создаёт пользователя `deploy` и конфиг сайта.

## 3. Домен (Beget → DNS → solonflowai.ru)
| Запись | Тип | Значение |
|---|---|---|
| `@` (solonflowai.ru) | A | IP сервера |
| `www` | A | IP сервера |

Старые A-записи на Vercel (`216.198.79.1` и др.) удалить. Обновление DNS — от минут до нескольких часов.
Когда `dig +short solonflowai.ru` покажет IP сервера, ещё раз запустить `setup-server.sh` — он выпустит HTTPS-сертификат.

## 4. Автодеплой из GitHub
GitHub → репозиторий → Settings → Secrets and variables → Actions → New repository secret:
| Секрет | Значение |
|---|---|
| `DEPLOY_HOST` | IP сервера |
| `DEPLOY_SSH_KEY` | содержимое `~/.ssh/solonflowai_deploy` (приватный ключ) |
| `DEPLOY_KNOWN_HOSTS` | вывод `ssh-keyscan -H IP` (необязательно, но надёжнее) |

После этого каждый push в `main` собирает сайт и выкладывает его на сервер (`.github/workflows/deploy.yml`), затем проверяет, что главные страницы отвечают 200.

## 5. После переезда
- Проверить с мобильного интернета без VPN: https://solonflowai.ru, https://www.solonflowai.ru → должен быть редирект на без www.
- Проверить старые адреса: `/site/about.html` → `/about` (301).
- Vercel можно оставить как запасной (`*.vercel.app`) или отключить от GitHub.
