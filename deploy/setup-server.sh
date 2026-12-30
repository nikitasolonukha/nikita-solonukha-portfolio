#!/usr/bin/env bash
# Первичная настройка VPS (Ubuntu 22.04/24.04) под solonflowai.ru. Запускать от root или через sudo.
# Повторный запуск безопасен. Что делает:
#   1) ставит nginx, certbot, rsync и включает файрвол (22, 80, 443);
#   2) создаёт пользователя deploy, в которого GitHub Actions выкладывает сайт;
#   3) кладёт конфиг nginx и включает его;
#   4) выпускает HTTPS-сертификат, если домен уже смотрит на этот сервер.
# Использование: sudo bash setup-server.sh "<публичный SSH-ключ для деплоя>" [email для Let's Encrypt]
set -euo pipefail

DEPLOY_KEY="${1:?нужен публичный SSH-ключ для деплоя первым аргументом}"
LE_EMAIL="${2:-}"
DOMAIN=solonflowai.ru
WEBROOT=/var/www/solonflowai
HERE="$(cd "$(dirname "$0")" && pwd)"

apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y nginx certbot python3-certbot-nginx rsync ufw

ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

id deploy >/dev/null 2>&1 || useradd --create-home --shell /bin/bash deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
grep -qxF "$DEPLOY_KEY" /home/deploy/.ssh/authorized_keys 2>/dev/null || echo "$DEPLOY_KEY" >> /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys

install -d -o deploy -g deploy "$WEBROOT/current"
if [ ! -f "$WEBROOT/current/index.html" ]; then
  echo '<!doctype html><meta charset="utf-8"><title>solonflowai.ru</title><p>Сайт скоро будет здесь.</p>' > "$WEBROOT/current/index.html"
  chown deploy:deploy "$WEBROOT/current/index.html"
fi

install -m 644 "$HERE/nginx-solonflowai.conf" /etc/nginx/sites-available/solonflowai.conf
ln -sf /etc/nginx/sites-available/solonflowai.conf /etc/nginx/sites-enabled/solonflowai.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

SERVER_IP="$(curl -4 -s https://ifconfig.me || true)"
DNS_IP="$(getent ahostsv4 "$DOMAIN" | awk 'NR==1{print $1}' || true)"
if [ -n "$SERVER_IP" ] && [ "$SERVER_IP" = "$DNS_IP" ]; then
  if [ -n "$LE_EMAIL" ]; then EMAIL_ARGS=(-m "$LE_EMAIL"); else EMAIL_ARGS=(--register-unsafely-without-email); fi
  certbot --nginx --non-interactive --agree-tos --redirect "${EMAIL_ARGS[@]}" -d "$DOMAIN" -d "www.$DOMAIN"
  echo "HTTPS включён."
else
  echo "Домен $DOMAIN пока смотрит на $DNS_IP, а сервер — $SERVER_IP."
  echo "После смены A-записей на Beget запусти этот скрипт ещё раз: он выпустит сертификат."
fi
echo "Готово. Сайт выкладывается в $WEBROOT/current пользователем deploy."
