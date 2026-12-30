// Генерирует страницы услуг и политику конфиденциальности в site/ в оформлении сайта.
// Запуск: node tools/build_pages.mjs  (после правки текстов ниже — запустить и закоммитить site/*.html)
// Шапка и контактный блок берутся из site/about.html, чтобы страницы выглядели родными.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const site = path.join(root, 'site');
const origin = 'https://solonflowai.ru';
const about = fs.readFileSync(path.join(site, 'about.html'), 'utf8');
const header = about.slice(about.indexOf('<body'), about.indexOf('<main id="main">')).replace(/^<body[^>]*>/, '');
const contact = about.slice(about.indexOf('<section class="contact-section compact-contact">'), about.indexOf('</main>'));
const footer = about.slice(about.indexOf('<footer'), about.indexOf('</footer>') + 9);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const arrow = '<svg class="inline-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M5 19 19 5M8 5h11v11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const link = (href, text) => `<a class="about-link" href="${href}">${text}</a>`;

const page = ({ slug, title, description, jsonld = [], body }) => {
  const url = `${origin}/${slug}`;
  const graph = jsonld.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonld })}</script>` : '';
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f5f4f0"><meta name="description" content="${esc(description)}"><title>${esc(title)}</title><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="vendor/lenis.css"><link rel="stylesheet" href="editorial.css"><link rel="stylesheet" href="motion.css"><script src="vendor/gsap.min.js" defer></script><script src="vendor/ScrollTrigger.min.js" defer></script><script src="vendor/lenis.min.js" defer></script><script src="app.js" defer></script><script src="motion.js" defer></script><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/media/share-about-20260925.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${origin}/media/share-about-20260925.png"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png">${graph}</head><body data-page="about">${header}<main id="main">${body}${contact}</main>${footer}</body></html>
`;
};

const person = { '@type': 'Person', '@id': `${origin}/#person`, name: 'Никита Солонуха', url: `${origin}/`, sameAs: ['https://github.com/nikitasolonukha', 'https://t.me/solonflowai'] };
const crumbs = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, slug], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${origin}/${slug}` })) });

// ---------- Услуги ----------
const services = [
  {
    slug: 'razrabotka-telegram-botov',
    name: 'Разработка Telegram-ботов',
    short: 'Боты, Mini App и платные сценарии в Telegram: от идеи до запуска.',
    title: 'Разработка Telegram-ботов и Mini App под ключ | Никита Солонуха',
    description: 'Разрабатываю Telegram-ботов и Mini App: платные подписки, каталоги, рассылки, мониторинг каналов, AI-ответы. Полный цикл от сценария до запуска.',
    h1: 'Разработка<br>Telegram-ботов <span>под задачу.</span>',
    meta: 'Telegram / Mini App<br>Python / Node.js',
    lead: 'Делаю ботов, которые решают конкретную задачу бизнеса: продают доступ, отвечают клиентам, собирают заявки, ведут рассылки и следят за каналами. Беру проект от идеи до работающего бота.',
    statement: [
      'Проектирую сценарий диалога, собираю backend, подключаю базу данных, оплату, внешние API и AI-модели, если они нужны. Если нужен интерфейс богаче кнопок, делаю Telegram Mini App.',
      'Подходит, если вы хотите принимать оплату за доступ к контенту, автоматизировать ответы клиентам, собирать лиды из чатов или публиковать материалы по расписанию.',
    ],
    does: [
      ['Платные боты', 'Подписки, оплата доступа, личный кабинет пользователя и база контента.'],
      ['Mini App', 'Веб-интерфейс внутри Telegram: каталог, трекер, калькулятор, игра.'],
      ['Автоматизация', 'Рассылки, публикации по расписанию, мониторинг каналов и дайджесты.'],
      ['AI-ответы', 'Бот отвечает по базе знаний компании и передаёт сложные вопросы человеку.'],
    ],
    facts: [['176 / 62', `пользователей и оплативших в ${link('case-ppbot.html', 'PP BOT')}, конверсия в оплату ≈35%`], ['125', `рецептов в базе ${link('case-ppbot.html', 'PP BOT')}`]],
    cases: [['case-ppbot.html', 'PP BOT', 'платный бот и WebApp с рецептами для блогера'], ['case-stepbystep.html', 'Степ', 'Telegram Mini App для ежедневных практик'], ['../review/roulette.html', 'Колесо Фортуны', 'игра для Telegram'], ['case-telegram-schedule.html', 'Telegram Schedule', 'суточная очередь публикаций из одного сообщения'], ['case-telegram-intel.html', 'Telegram Intel', 'мониторинг каналов, алерты и дайджест в боте'], ['case-support-rag.html', 'AI Support', 'RAG-поддержка в Telegram']],
    faq: [
      ['Можно начать без готового ТЗ?', 'Да. Достаточно описать задачу своими словами: я задам вопросы, предложу сценарий бота и этапы работы.'],
      ['Бот сможет принимать оплату?', `Да, платный доступ — частый сценарий. Пример — ${link('case-ppbot.html', 'PP BOT')}: из 176 пользователей 62 оплатили доступ.`],
      ['Чем Mini App отличается от обычного бота?', 'Обычный бот общается сообщениями и кнопками. Mini App открывает внутри Telegram полноценный интерфейс: каталог, формы, графики, игры.'],
      ['Можно подключить AI, чтобы бот отвечал сам?', `Да. Бот может отвечать по базе знаний компании и передавать человеку то, на что ответа нет. Пример — ${link('case-support-rag.html', 'AI Support')}.`],
    ],
  },
  {
    slug: 'ai-avtomatizaciya',
    name: 'AI-автоматизация для бизнеса',
    short: 'AI-ассистенты, RAG по базе знаний, разбор звонков и лидов.',
    title: 'AI-автоматизация для бизнеса: AI-ассистенты, RAG, разбор звонков | Никита Солонуха',
    description: 'Внедряю AI в процессы бизнеса: разбор звонков из телефонии и CRM, AI-поддержка по базе знаний (RAG), поиск лидов, агенты с подтверждением действий.',
    h1: 'AI-автоматизация<br>для бизнеса <span>без магии.</span>',
    meta: 'AI / RAG / агенты<br>Python / n8n',
    lead: 'Встраиваю AI туда, где сотрудники тратят время на рутину: прослушивание звонков, ответы на однотипные вопросы, поиск клиентов, подготовку отчётов. Результат — рабочая система, а не демо.',
    statement: [
      'Связываю AI с данными компании: телефонией, CRM, базой знаний, Telegram. Важные действия агент не выполняет сам — он ставит работу на паузу и запрашивает решение человека.',
      'Каждую систему проверяю на реальных данных и показываю результат в понятном виде: отчёт, сообщение в Telegram, карточка в CRM.',
    ],
    does: [
      ['Разбор звонков', 'Запись из телефонии, расшифровка, контекст сделки из CRM, AI-разбор и отчёт.'],
      ['AI-поддержка (RAG)', 'Ответы клиентам по базе знаний компании с передачей сложных случаев менеджеру.'],
      ['Поиск лидов', 'Система находит релевантные сообщения и компании и готовит черновик ответа.'],
      ['AI-агенты', 'Агент выполняет шаги процесса и запрашивает подтверждение перед важным действием.'],
    ],
    facts: [['155', `звонков в рабочем отчёте, 54 AI-разбора в ${link('case-legal-automation.html', 'AI Sales Assistant')}`]],
    cases: [['case-legal-automation.html', 'AI Sales Assistant', 'AI-анализ звонков из Sipuni с контекстом из Bitrix24'], ['case-support-rag.html', 'AI Support', 'RAG-поддержка в Telegram'], ['case-telegram-leads.html', 'Telegram AI Lead Hunter', 'лиды из Telegram и черновики ответа'], ['case-gigant.html', 'GIGANT', 'агент с подтверждением действий'], ['case-vibe-autorouter.html', 'Vibe AutoRouter', 'выбор модели под задачу и бюджет'], ['case-copilot.html', 'n8n Copilot', 'редакционный процесс на n8n']],
    faq: [
      ['С чего начать внедрение AI?', 'С одного процесса, где больше всего ручной работы: например, прослушивание звонков или ответы на типовые вопросы. Его автоматизируем первым и смотрим на результат.'],
      ['AI не будет делать ошибки?', 'Ошибаться может любая модель, поэтому критичные действия остаются за человеком: агент готовит решение, а подтверждает его сотрудник.'],
      ['Нужно ли менять текущие сервисы?', 'Обычно нет. Подключаюсь к тому, чем вы уже пользуетесь: телефонии, CRM, Telegram, таблицам.'],
      ['Что такое RAG?', 'Это подход, при котором AI отвечает не «из головы», а по документам и базе знаний компании. Так ответы точнее и опираются на ваши данные.'],
    ],
  },
  {
    slug: 'razrabotka-saitov',
    name: 'Разработка сайтов и веб-сервисов',
    short: 'Сайты компаний, лендинги и веб-сервисы с backend и базой данных.',
    title: 'Разработка сайтов и веб-сервисов под ключ | Никита Солонуха',
    description: 'Разрабатываю сайты компаний, лендинги и веб-сервисы: дизайн, адаптивная вёрстка, backend, база данных, интеграции и запуск. Next.js, Python, PostgreSQL.',
    h1: 'Сайты<br>и веб-сервисы <span>под ключ.</span>',
    meta: 'Сайты / сервисы<br>Next.js / Python',
    lead: 'Делаю сайты, которые объясняют предложение и ведут посетителя к заявке, и веб-сервисы с логикой, базой данных и личными кабинетами. Полный цикл: от структуры до запуска.',
    statement: [
      'Проектирую структуру и сценарий страницы, собираю адаптивный интерфейс, подключаю backend, базу данных и интеграции. Проверяю результат на телефонах и компьютерах.',
      'Подходит для сайта компании или специалиста, лендинга под продукт, а также для сервисов: LMS, трекеров, калькуляторов, конфигураторов.',
    ],
    does: [
      ['Сайты компаний', 'Структура, тексты по смыслу, адаптивная вёрстка и путь к заявке.'],
      ['Веб-сервисы', 'Личные кабинеты, роли, база данных, CMS и платёжные сценарии.'],
      ['Интерактив', 'Калькуляторы, 3D-конфигураторы, каталоги и интерактивные блоки.'],
      ['Запуск', 'Хостинг, домен, HTTPS, базовое SEO и аналитика.'],
    ],
    facts: [['11', `типов блоков уроков в ${link('case-premium-lms.html', 'Академии LMS')}`], ['37', `опубликованных кейсов в ${link('work.html', 'портфолио')}`]],
    cases: [['case-lexlegal.html', 'LexLegal', 'сайт юридического консалтинга'], ['case-magnum.html', 'MAGNUM', 'сайт клуба спортивного покера'], ['case-garmony.html', 'GARMONY', 'сайт интерьерных дверей'], ['case-protective-structures.html', 'KONTUR', 'сайт защитных систем для объектов'], ['case-premium-lms.html', 'Академия LMS', 'платформа для онлайн-обучения'], ['case-portnoy.html', 'Портной', 'ателье с 3D-конфигуратором'], ['case-ritm.html', 'Ритм', 'трекер привычек и тренировок'], ['case-desert-wheels.html', 'Desert Wheels', 'калькулятор экономики проката']],
    faq: [
      ['Сайт будет хорошо смотреться на телефоне?', 'Да. Каждую страницу проверяю на ширине телефона, планшета и компьютера.'],
      ['Можно ли потом менять тексты самостоятельно?', 'Если тексты будут часто меняться, подключаю CMS — панель, где их можно редактировать без программиста.'],
      ['Поможете с доменом и хостингом?', 'Да. Подключаю домен, хостинг и HTTPS, настраиваю базовое SEO и аналитику.'],
      ['Чем веб-сервис отличается от сайта?', 'Сайт рассказывает и ведёт к заявке. Веб-сервис выполняет работу: хранит данные, считает, даёт пользователю личный кабинет.'],
    ],
  },
  {
    slug: 'integraciya-crm',
    name: 'Интеграции CRM, телефонии и n8n',
    short: 'Связываю CRM, телефонию, Telegram и таблицы в сквозные процессы.',
    title: 'Интеграции Bitrix24, телефонии и n8n: автоматизация процессов | Никита Солонуха',
    description: 'Настраиваю интеграции CRM, телефонии, Telegram и внешних API: Bitrix24, Sipuni, n8n, Shopify. Убираю ручной перенос данных между сервисами.',
    h1: 'Интеграции<br>CRM и телефонии <span>без ручной работы.</span>',
    meta: 'Bitrix24 / Sipuni<br>n8n / API',
    lead: 'Связываю сервисы, которыми пользуется команда, в один процесс: данные из телефонии, CRM, форм и мессенджеров попадают туда, где они нужны, без копирования вручную.',
    statement: [
      'Работаю с API сервисов напрямую и через n8n: собираю цепочки, где одно событие запускает следующие шаги — от записи звонка до отчёта руководителю.',
      'Подходит, если сотрудники переносят данные между системами вручную, теряют заявки или собирают отчёты по кусочкам.',
    ],
    does: [
      ['CRM и телефония', 'Звонки, сделки и контакты связаны между собой и с отчётами.'],
      ['n8n-процессы', 'Цепочки автоматизации: сбор, обогащение и передача данных.'],
      ['Сбор данных', 'Выгрузка из внешних источников и API в удобном виде.'],
      ['Уведомления', 'Важные события приходят в Telegram ответственному сотруднику.'],
    ],
    facts: [['15', `узлов в n8n-workflow ${link('case-maps-lead-generator.html', 'B2B Lead Generator')}`], ['40', `уникальных объявлений за 6 HTTP-запросов в ${link('case-meta-ads.html', 'Meta Ads Library Collector')}`]],
    cases: [['case-legal-automation.html', 'AI Sales Assistant', 'Sipuni + Bitrix24 + Telegram'], ['case-maps-lead-generator.html', 'B2B Lead Generator', 'поиск компаний и контактов на n8n'], ['case-meta-ads.html', 'Meta Ads Library Collector', 'сбор рекламы из библиотеки объявлений'], ['case-shopify-store-builder.html', 'Shopify Store Builder', 'магазин из товара'], ['case-telegram-schedule.html', 'Telegram Schedule', 'очередь публикаций в Telegram-чаты']],
    faq: [
      ['С какими сервисами вы работали?', `Bitrix24, Sipuni, Telegram, Shopify, n8n и внешние API. Пример связки — ${link('case-legal-automation.html', 'AI Sales Assistant')}.`],
      ['Что если у сервиса нет готовой интеграции?', 'Чаще всего у сервиса есть API, и интеграцию можно собрать под задачу. Это проверяю на старте.'],
      ['Нужен ли n8n?', 'Не всегда. n8n удобен, когда процесс часто меняется и его нужно видеть наглядно. Для стабильных задач пишу интеграцию кодом.'],
      ['Данные не потеряются?', 'Процесс проверяю на реальных данных и настраиваю уведомления об ошибках, чтобы сбой не остался незамеченным.'],
    ],
  },
];

const faqBlock = faq => `<section class="service-faq" aria-labelledby="faq-title"><p class="eyebrow">Вопросы</p><h2 id="faq-title">Частые <span>вопросы.</span></h2>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;
const strip = html => html.replace(/<[^>]+>/g, '');

for (const s of services) {
  const body = `<div class="shell about-page"><p class="eyebrow">${link('uslugi.html', 'Услуги')} / ${s.name}</p><h1>${s.h1}</h1><div class="about-page-lead"><span>${s.meta}</span><p>${s.lead}</p></div><div class="about-page-statement">${s.statement.map(p => `<p>${p}</p>`).join('')}</div><section class="about-services"><p class="eyebrow">Что делаю</p>${s.does.map(([h, p], i) => `<div><span>0${i + 1}</span><h2>${h}</h2><p>${p}</p></div>`).join('')}</section><section class="about-facts" aria-label="Цифры из кейсов">${s.facts.map(([n, t]) => `<div><strong>${n}</strong><span>${t}</span></div>`).join('')}</section><section class="about-experience" aria-labelledby="cases-title"><p class="eyebrow">Кейсы</p><h2 id="cases-title">Что уже <span>сделано.</span></h2><article><p class="about-exp-date">${s.cases.length} кейсов</p><div class="about-exp-body"><dl class="about-exp-projects">${s.cases.map(([href, name, what]) => `<div><dt>${link(href, name)}</dt><dd>${what}</dd></div>`).join('')}</dl></div></article></section>${faqBlock(s.faq)}<a class="archive-entry" href="contact.html"><span>Обсудить задачу</span><span>Контакт ${arrow}</span></a></div>`;
  const jsonld = [
    { '@type': 'Service', name: s.name, description: s.description, serviceType: s.name, provider: { '@id': `${origin}/#person` }, areaServed: 'RU', url: `${origin}/${s.slug}` },
    person,
    crumbs([['Главная', ''], ['Услуги', 'uslugi'], [s.name, s.slug]]),
    { '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) },
  ];
  fs.writeFileSync(path.join(site, `${s.slug}.html`), page({ slug: s.slug, title: s.title, description: s.description, jsonld, body }));
}

// ---------- Хаб услуг ----------
{
  const body = `<div class="shell about-page"><p class="eyebrow">Услуги / Никита Солонуха</p><h1>Чем могу<br>помочь <span>бизнесу.</span></h1><div class="about-page-lead"><span>Москва / Remote<br>Full-stack / AI</span><p>Беру задачу от идеи или неполного ТЗ и довожу до работающего продукта. Ниже — четыре направления, в каждом есть опубликованные кейсы.</p></div><section class="about-services">${services.map((s, i) => `<div><span>0${i + 1}</span><h2>${link(`${s.slug}.html`, s.name)}</h2><p>${s.short}</p></div>`).join('')}</section><a class="archive-entry" href="work.html"><span>Посмотреть все кейсы</span><span>Работы ${arrow}</span></a></div>`;
  const jsonld = [person, crumbs([['Главная', ''], ['Услуги', 'uslugi']]), { '@type': 'ItemList', itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${origin}/${s.slug}` })) }];
  fs.writeFileSync(path.join(site, 'uslugi.html'), page({ slug: 'uslugi', title: 'Услуги: Telegram-боты, AI-автоматизация, сайты, интеграции | Никита Солонуха', description: 'Разработка Telegram-ботов, AI-автоматизация, сайты и веб-сервисы, интеграции CRM и телефонии. Полный цикл от идеи до запуска.', jsonld, body }));
}

// ---------- Политика конфиденциальности ----------
// {{OWNER_NAME}}, {{INN}}, {{OGRNIP}}, {{EMAIL}}, {{POLICY_DATE}} подставляет scripts/build-vercel.mjs из site.config.json.
{
  const sections = [
    ['1. Общие положения', [
      'Настоящая политика определяет порядок обработки и защиты персональных данных посетителей сайта https://solonflowai.ru (далее — Сайт) и составлена в соответствии с Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных».',
      'Оператор персональных данных — индивидуальный предприниматель {{OWNER_NAME}}, ИНН {{INN}}, ОГРНИП {{OGRNIP}} (далее — Оператор). Контактный адрес электронной почты: {{EMAIL}}.',
      'Используя Сайт и направляя Оператору обращения, посетитель соглашается с настоящей политикой. Если посетитель не согласен с политикой, ему следует покинуть Сайт и не направлять обращения.',
    ]],
    ['2. Какие данные обрабатываются', [
      'При обращении по электронной почте или в Telegram: имя, контактные данные (адрес электронной почты, имя пользователя или номер телефона в мессенджере) и сведения, которые посетитель сам указал в обращении.',
      'При посещении Сайта, если посетитель дал согласие на использование cookie: данные, которые собирает сервис веб-аналитики Яндекс Метрика, — cookie-файлы, IP-адрес, сведения о браузере и устройстве, адреса посещённых страниц, время посещения, источник перехода, действия на странице (клики, прокрутка, движения курсора — инструмент Вебвизор).',
      'Оператор не собирает специальные категории персональных данных и биометрические данные.',
    ]],
    ['3. Цели обработки', [
      'Ответ на обращения посетителей, обсуждение и выполнение работ по их запросу.',
      'Анализ посещаемости Сайта и улучшение его работы (при наличии согласия на cookie).',
    ]],
    ['4. Правовые основания', [
      'Согласие субъекта персональных данных, а также заключение и исполнение договора, стороной которого является субъект персональных данных (п. 1 и п. 5 ч. 1 ст. 6 Федерального закона № 152-ФЗ).',
    ]],
    ['5. Порядок и сроки обработки', [
      'Оператор обрабатывает персональные данные с использованием средств автоматизации и без них: сбор, запись, систематизация, накопление, хранение, уточнение, использование, удаление и уничтожение.',
      'Персональные данные хранятся не дольше, чем этого требуют цели обработки, и уничтожаются по их достижении или при отзыве согласия, если иное не предусмотрено законом. Данные обращений хранятся не дольше 3 лет с момента последнего обращения.',
      'Оператор принимает правовые, организационные и технические меры для защиты персональных данных от неправомерного доступа, изменения, распространения и уничтожения.',
    ]],
    ['6. Передача третьим лицам', [
      'Оператор не продаёт и не передаёт персональные данные третьим лицам, кроме случаев, предусмотренных законом.',
      'Для веб-аналитики используется сервис Яндекс Метрика (ООО «Яндекс», Россия). Обработка данных сервисом регулируется его собственными условиями.',
      'Если посетитель сам выбирает связь через Telegram, его данные обрабатываются также в соответствии с правилами этого мессенджера.',
    ]],
    ['7. Cookie', [
      'Сайт использует технически необходимые cookie для запоминания выбора посетителя и, при наличии согласия, cookie Яндекс Метрики для статистики посещений.',
      'Согласие на аналитические cookie даётся кнопкой «Принять» в уведомлении на Сайте. Отказаться можно кнопкой «Отклонить» или в любой момент удалив cookie в настройках браузера.',
    ]],
    ['8. Права субъекта персональных данных', [
      'Посетитель вправе получить сведения об обработке своих персональных данных, потребовать их уточнения, блокирования или уничтожения, отозвать согласие на обработку, а также обжаловать действия Оператора в Роскомнадзоре или в суде.',
      'Запросы направляются на адрес {{EMAIL}}. Оператор отвечает в сроки, установленные Федеральным законом № 152-ФЗ.',
    ]],
    ['9. Заключительные положения', [
      'Оператор вправе изменять настоящую политику. Актуальная редакция всегда доступна по адресу https://solonflowai.ru/privacy.',
      'Редакция от {{POLICY_DATE}}.',
    ]],
  ];
  const body = `<div class="shell about-page legal-page"><p class="eyebrow">Документы</p><h1>Политика <span>конфиденциальности.</span></h1><div class="legal-text">${sections.map(([h, ps]) => `<section><h2>${h}</h2>${ps.map(p => `<p>${p}</p>`).join('')}</section>`).join('')}</div></div>`;
  fs.writeFileSync(path.join(site, 'privacy.html'), page({ slug: 'privacy', title: 'Политика конфиденциальности | Никита Солонуха', description: 'Политика обработки персональных данных и использования cookie на сайте solonflowai.ru.', jsonld: [crumbs([['Главная', ''], ['Политика конфиденциальности', 'privacy']])], body }));
}

console.log(`Pages: ${services.length} services, uslugi, privacy`);
