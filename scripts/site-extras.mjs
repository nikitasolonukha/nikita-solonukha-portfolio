// Общие вставки во все страницы при сборке: меню «Услуги», подвал с реквизитами,
// подтверждение для Вебмастера/Search Console, хлебные крошки кейсов, cookie + Яндекс Метрика.
// Данные берутся из site.config.json в корне репозитория.
import fs from 'node:fs';
import path from 'node:path';

export const loadConfig = root => JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Реквизиты обязательны для продакшен-сборки: без них политика конфиденциальности неполная.
export const checkRequisites = (config, strict) => {
  const { name, inn, ogrnip } = config.owner || {};
  const missing = [['owner.name', name], ['owner.inn', inn], ['owner.ogrnip', ogrnip]].filter(([, v]) => !String(v || '').trim()).map(([k]) => k);
  if (!missing.length) return true;
  const message = `site.config.json: не заполнены ${missing.join(', ')} — реквизиты в подвале и политике будут пустыми`;
  if (strict) throw new Error(message);
  console.warn(`WARNING ${message}`);
  return false;
};

const requisitesLine = config => {
  const { name, inn, ogrnip } = config.owner || {};
  if (!name) return '';
  return `<span>ИП ${esc(name)}${inn ? ` · ИНН ${esc(inn)}` : ''}${ogrnip ? ` · ОГРНИП ${esc(ogrnip)}` : ''}</span>`;
};

const metrikaScript = (id, privacyHref) => `<script>(function(){var K='cookie-consent',ID=${Number(id)};function load(){(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t);a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(ID,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||!window.ym)return;var h=a.getAttribute('href')||'';if(h.indexOf('https://t.me/')===0)ym(ID,'reachGoal','click_telegram');else if(h.indexOf('mailto:')===0)ym(ID,'reachGoal','click_email');},true);}var v=null;try{v=localStorage.getItem(K)}catch(e){}if(v==='accept'){load();return}if(v==='reject')return;document.addEventListener('DOMContentLoaded',function(){var d=document.createElement('div');d.className='cookie-note';d.setAttribute('role','region');d.setAttribute('aria-label','Уведомление о cookie');d.innerHTML='<p>Сайт использует cookie и Яндекс Метрику для статистики посещений. <a href="${privacyHref}">Подробнее</a></p><button type="button" data-choice="accept">Принять</button><button type="button" data-choice="reject">Отклонить</button>';d.addEventListener('click',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-choice');if(!c)return;try{localStorage.setItem(K,c)}catch(_){}d.remove();if(c==='accept')load();});document.body.appendChild(d);});})();</script>`;

const breadcrumbs = (source, url) => {
  const title = (source.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const name = title.split(/\s+[—|]\s+/)[0].trim();
  if (!name) return '';
  const data = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://solonflowai.ru/' },
    { '@type': 'ListItem', position: 2, name: 'Работы', item: 'https://solonflowai.ru/work' },
    { '@type': 'ListItem', position: 3, name, item: url },
  ] };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
};

// rel: путь страницы относительно корня сайта ('about.html', 'review/roulette.html').
export const applyExtras = (source, rel, config) => {
  const inReview = rel.startsWith('review/');
  const up = inReview ? '../' : '';
  const name = path.basename(rel);

  if (!inReview) {
    source = source.replaceAll('<a href="work.html">Работы</a>', '<a href="work.html">Работы</a><a href="uslugi.html">Услуги</a>');
  }

  const meta = `<div class="footer-meta"><a href="${up}uslugi.html">Услуги</a><a href="${up}privacy.html">Политика конфиденциальности</a>${requisitesLine(config)}</div>`;
  if (source.includes('<footer class="site-footer shell">')) {
    source = source.replace(/(<footer class="site-footer shell">[\s\S]*?)<\/footer>/, `$1${meta}</footer>`);
  } else if (source.includes('<footer class="portfolio-footer">')) {
    source = source.replace(/(<footer class="portfolio-footer"><div class="wrap">[\s\S]*?)<\/div><\/footer>/, `$1<a href="${up}uslugi.html">Услуги</a><a href="${up}privacy.html">Политика конфиденциальности</a></div></footer>`);
  }

  if (name === 'privacy.html') {
    const { name: owner, inn, ogrnip } = config.owner || {};
    source = source.replaceAll('{{OWNER_NAME}}', esc(owner || '[ФИО не заполнено]'))
      .replaceAll('{{INN}}', esc(inn || '[не заполнено]'))
      .replaceAll('{{OGRNIP}}', esc(ogrnip || '[не заполнено]'))
      .replaceAll('{{EMAIL}}', `<a class="about-link" href="mailto:${esc(config.email)}">${esc(config.email)}</a>`)
      .replaceAll('{{POLICY_DATE}}', esc(config.policyDate));
  }

  if (rel === 'index.html') {
    const tags = [
      config.yandexVerification && `<meta name="yandex-verification" content="${esc(config.yandexVerification)}">`,
      config.googleVerification && `<meta name="google-site-verification" content="${esc(config.googleVerification)}">`,
    ].filter(Boolean).join('');
    if (tags) source = source.replace('</head>', `${tags}</head>`);
  }

  if (/^case-[a-z0-9-]+\.html$/.test(name) && !inReview && !source.includes('"BreadcrumbList"')) {
    source = source.replace('</head>', `${breadcrumbs(source, `https://solonflowai.ru/${name.replace(/\.html$/, '')}`)}</head>`);
  }

  if (config.yandexMetrikaId && /^\d+$/.test(String(config.yandexMetrikaId))) {
    source = source.replace('</body>', `${metrikaScript(config.yandexMetrikaId, `${up}privacy`)}</body>`);
  }
  return source;
};
