/* Content loader — fetches JSON files from GitHub Contents API for a public repo.
   Works on GitHub Pages without any build step.
   Config: set REPO / BRANCH to match your setup.
*/
(function () {
  'use strict';

  const CACHE = {};
  const LANG = () => (localStorage.getItem('ys_lang') || 'uk');

  async function listCollection(name) {
    if (CACHE[name]) return CACHE[name];
    try {
      const res = await fetch(`content/${name}/_index.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('index missing: ' + res.status);
      const items = await res.json();
      const visible = items.filter(x => x.published !== false);
      if (name === 'books' || name === 'certificates' || name === 'awards' || name === 'recommendations' || name === 'projects' || name === 'speaking') {
        visible.sort((a, b) => (a.order || 0) - (b.order || 0));
      } else {
        visible.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      }
      CACHE[name] = visible;
      return visible;
    } catch (e) {
      console.warn('content load failed for ' + name, e);
      return [];
    }
  }

  async function loadBySlug(name, slug) {
    const list = await listCollection(name);
    return list.find(x => x.__slug === slug);
  }

  function tr(item, field) {
    const lang = LANG();
    return item[field + '_' + lang] || item[field] || item[field + '_uk'] || '';
  }

  function fmtDate(iso) {
    if (!iso) return '';
    try { return new Date(iso).toLocaleDateString(LANG() === 'uk' ? 'uk-UA' : 'en-US', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
    catch { return iso; }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  function renderCard(item, collection, readMoreText) {
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const title = escapeHtml(tr(item, 'title'));
    const desc  = escapeHtml(tr(item, 'summary'));
    const tag   = escapeHtml(tr(item, 'tag') || item.tag || '');
    const date  = escapeHtml(fmtDate(item.date));
    const href  = `${collection === 'cases' ? 'cases' : 'blog'}.html?slug=${encodeURIComponent(item.__slug)}`;
    const cover = item.cover
      ? `<div class="card__cover"><img src="${escapeHtml(item.cover)}" alt="" loading="lazy"></div>`
      : '';
    const sourceLbl = escapeHtml(dict['card.source'] || 'Джерело');
    const source = item.source
      ? `<div style="font-family:var(--font-mono);font-size:.68rem;letter-spacing:.15em;text-transform:uppercase;color:var(--text-mute);margin-top:1rem">${sourceLbl} · ${escapeHtml(tr(item,'source'))}</div>`
      : '';
    const linkLbl = escapeHtml(dict[collection === 'cases' ? 'cases.readMore' : 'cases.readMore'] || readMoreText || 'Читати →');
    return `
      <article class="card ${cover ? 'card--with-cover' : ''}">
        ${cover}
        <div class="card__body">
          ${tag ? `<div class="card__tag">${tag}</div>` : ''}
          ${date ? `<div class="card__date">${date}</div>` : ''}
          <h3>${title}</h3>
          <p>${desc}</p>
          ${source}
          <a href="${href}" class="card__link">${linkLbl}</a>
        </div>
      </article>`;
  }

  function renderBookCard(item) {
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const title = escapeHtml(tr(item, 'title'));
    const year  = escapeHtml(item.year || '');
    const langs = escapeHtml(item.languages || '');
    // Blurbs run long. Show the opening and let the rest wait behind a toggle,
    // so the shelf stays scannable. Some books open with a label — "Художній
    // трилер." — so keep taking sentences until the preview actually says
    // something.
    // Measure the plain text: escaping first would make an apostrophe cost
    // five characters of the budget and cut the lead short.
    const plain = tr(item, 'description') || '';
    const sentences = plain.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g) || [plain];
    let lead = '', taken = 0;
    while (taken < sentences.length) {
      const next = sentences[taken];
      if (taken > 0 && (lead.length >= 110 || lead.length + next.length > 220)) break;
      lead += next;
      taken++;
    }
    lead = escapeHtml(lead.trim());
    const rest = escapeHtml(sentences.slice(taken).join('').trim());
    // Covers carry their own typography, so the card shows the one that
    // matches the interface language and falls back to the Ukrainian art.
    const coverSrc = tr(item, 'cover');
    const cover = coverSrc ? `<img src="${escapeHtml(coverSrc)}" alt="${title}" loading="lazy" style="width:100%;height:100%;object-fit:cover">` : `<h3>${title}</h3>`;
    const isPaid = item.paid === true;
    const price = Number(item.price_usd || 0);
    const links = [];
    if (item.pdf_url_uk) links.push(`<a href="${escapeHtml(item.pdf_url_uk)}" target="_blank" rel="noopener" class="btn" style="padding:.6rem 1rem;font-size:.7rem">📖 ${LANG()==='en'?'Read in Ukrainian':'Читати українською'}</a>`);
    if (item.pdf_url_en) links.push(`<a href="${escapeHtml(item.pdf_url_en)}" target="_blank" rel="noopener" class="btn btn--ghost" style="padding:.6rem 1rem;font-size:.7rem">🇬🇧 ${LANG()==='en'?'Read in English':'Читати англійською'}</a>`);
    else if (item.patreon_url) links.push(`<a href="${escapeHtml(item.patreon_url)}" target="_blank" rel="noopener" class="btn btn--ghost" style="padding:.6rem 1rem;font-size:.7rem">🇬🇧 English on Patreon ↗</a>`);
    if (!links.length && item.buy_url) links.push(`<a href="${escapeHtml(item.buy_url)}" target="_blank" rel="noopener" class="card__link">Читати ↗</a>`);

    // Files to keep: PDF plus EPUB / FB2 for e-ink readers and apps like FBReader.
    // One row per language, formats in fixed columns — a language shows up only
    // when its files exist, so RU appears without disturbing the other rows.
    const FORMATS = ['pdf', 'epub', 'fb2'];
    const dl = [];
    [['uk', 'UA'], ['en', 'EN'], ['ru', 'RU']].forEach(([code, badge]) => {
      const cells = FORMATS.map(f => {
        const url = item[f + '_url_' + code];
        return url
          ? `<a href="${escapeHtml(url)}" download class="book__dl">${f.toUpperCase()}</a>`
          : '<span class="book__dl book__dl--none"></span>';
      });
      if (FORMATS.some(f => item[f + '_url_' + code])) {
        dl.push(`<span class="book__dl-lang">${badge}</span>${cells.join('')}`);
      }
    });
    // Folded away behind one button: nine links is a lot of card to spend on
    // something most visitors read past. <details> keeps it keyboard-usable
    // and working with no JS of ours.
    const dlRow = dl.length
      ? `<details class="book__dls">
           <summary class="book__dl-toggle"><span class="book__dl-toggle-text">${escapeHtml(dict['books.download'] || 'Завантажити')}</span><span class="book__arrow" aria-hidden="true"></span></summary>
           <div class="book__dl-grid">${dl.join('')}</div>
         </details>`
      : '';

    const paidBlock = isPaid
      ? `<div class="book-purchase">
           <div class="book-purchase__line">
             <span class="book-purchase__badge">${escapeHtml(dict['books.paid.badge'] || 'Платне видання')}</span>
             <strong>$${price}</strong>
           </div>
           <p>${escapeHtml(dict['books.paid.bundle'] || 'Одна мова · PDF, EPUB і FB2 · персональна копія')}</p>
           <button type="button" class="btn btn--filled book-purchase__open" data-book-buy="${escapeHtml(item.__slug || '')}">${escapeHtml(dict['books.paid.buy'] || 'Купити за $25')}</button>
         </div>`
      : '';

    return `
      <div class="book"${item.__slug ? ` id="book-${escapeHtml(item.__slug)}"` : ''}>
        <div class="book__cover">${cover}</div>
        <div>
          <div class="book__meta">${year}${langs ? ' · ' + langs : ''}</div>
          <h4>${title}</h4>
          <p>${lead}</p>
          ${rest ? `<details class="book__more">
              <summary class="book__more-toggle"><span class="book__more-text">${escapeHtml(dict['books.more'] || 'Детальніше')}</span><span class="book__arrow" aria-hidden="true"></span></summary>
              <p class="book__more-body">${rest}</p>
            </details>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1rem">${links.join('')}</div>
          ${paidBlock}
          ${isPaid ? '' : dlRow}
        </div>
      </div>`;
  }

  function bindBookPurchases(target, items) {
    const old = document.getElementById('book-purchase-dialog');
    if (old) old.remove();

    target.querySelectorAll('[data-book-buy]').forEach(button => {
      button.addEventListener('click', () => {
        const item = items.find(x => x.__slug === button.dataset.bookBuy);
        if (!item) return;

        const lang = LANG();
        const dict = (window.__i18nDict && window.__i18nDict[lang]) || {};
        const tx = (k, uk, en) => escapeHtml(dict[k] || (lang === 'en' ? en : uk));
        const title = escapeHtml(tr(item, 'title'));
        const price = Number(item.price_usd || 25);
        const today = new Date();
        const date = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('');
        const random = Math.random().toString(36).slice(2, 7).toUpperCase();
        const orderCode = `BR-${date}-${random}`;

        const dialog = document.createElement('dialog');
        dialog.id = 'book-purchase-dialog';
        dialog.className = 'book-purchase-dialog';
        dialog.innerHTML = `
          <button type="button" class="book-purchase-dialog__close" aria-label="${tx('books.paid.close', 'Закрити', 'Close')}">×</button>
          <div class="book-purchase-dialog__eyebrow">${tx('books.paid.badge', 'Платне видання', 'Paid edition')} · $${price}</div>
          <h2>${title}</h2>
          <p class="book-purchase-dialog__lead">${tx('books.paid.lead', 'Оберіть мову, сплатіть зручним способом і надішліть дані операції. Після ручної перевірки ви отримаєте персонально маркований комплект.', 'Choose a language, pay using either method, and send the transaction details. After manual verification, you will receive a personally marked bundle.')}</p>

          <div class="book-purchase-dialog__steps">
            <section>
              <span>01</span>
              <label for="book-order-language">${tx('books.paid.language', 'Мова книги', 'Book language')}</label>
              <select id="book-order-language">
                <option value="UA">Українська / Ukrainian</option>
                <option value="EN">English</option>
                <option value="RU">Русский / Russian</option>
              </select>
            </section>

            <section>
              <span>02</span>
              <div class="book-purchase-dialog__payment-title">${tx('books.paid.payment', 'Сплатіть $25', 'Pay $25')}</div>
              <div class="book-payment-grid">
                <div class="book-payment-card">
                  <strong>PayPal</strong>
                  <code>shadow@yehorselin.com</code>
                  <a class="btn btn--ghost" href="https://www.paypal.com/myaccount/transfer/homepage/pay" target="_blank" rel="noopener">${tx('books.paid.open_paypal', 'Відкрити PayPal', 'Open PayPal')}</a>
                </div>
                <div class="book-payment-card">
                  <strong>Monobank</strong>
                  <small>${tx('books.paid.mono_note', 'Еквівалент $25 за курсом вашої картки', 'The $25 equivalent at your card rate')}</small>
                  <a class="btn btn--ghost" href="https://send.monobank.ua/jar/8KyRZh9tTY" target="_blank" rel="noopener">${tx('books.paid.open_mono', 'Відкрити Банку', 'Open Monobank')}</a>
                </div>
              </div>
              <div class="book-order-code"><span>${tx('books.paid.order', 'Код замовлення', 'Order code')}</span><code>${orderCode}</code></div>
            </section>

            <section>
              <span>03</span>
              <form class="book-order-form">
                <label>${tx('books.paid.method', 'Спосіб оплати', 'Payment method')}
                  <select name="method" required><option>PayPal</option><option>Monobank</option></select>
                </label>
                <label>${tx('books.paid.email', 'Email для отримання книги', 'Delivery email')}
                  <input name="email" type="email" autocomplete="email" required placeholder="name@example.com">
                </label>
                <label>${tx('books.paid.transaction', 'Номер або ID операції', 'Transaction number or ID')}
                  <input name="transaction" type="text" required minlength="4" placeholder="${tx('books.paid.transaction_hint', 'Вкажіть після оплати', 'Enter after payment')}">
                </label>
                <p class="book-order-form__privacy">${tx('books.paid.privacy', 'Email та номер операції використовуються лише для перевірки платежу й доставки. Автоматичного завантаження немає.', 'Your email and transaction number are used only to verify payment and deliver the files. There is no automatic download.')}</p>
                <button class="btn btn--filled" type="submit">${tx('books.paid.confirm', 'Обрати спосіб надсилання', 'Choose how to send')}</button>
              </form>
              <div class="book-send-options" hidden aria-live="polite">
                <strong>${tx('books.paid.send_title', 'Як надіслати підтвердження?', 'How would you like to send it?')}</strong>
                <p>${tx('books.paid.send_note', 'Оберіть зручний варіант. Готовий лист уже міститиме всі дані замовлення.', 'Choose any option. The prepared message will already contain all order details.')}</p>
                <div class="book-send-options__grid">
                  <a class="btn btn--filled" data-send="gmail" target="_blank" rel="noopener">Gmail</a>
                  <a class="btn btn--ghost" data-send="outlook" target="_blank" rel="noopener">Outlook</a>
                  <a class="btn btn--ghost" data-send="mailapp">${tx('books.paid.mail_app', 'Інша пошта', 'Other mail app')}</a>
                  <button class="btn btn--ghost" type="button" data-send="copy">${tx('books.paid.copy', 'Скопіювати дані', 'Copy order details')}</button>
                </div>
                <p class="book-send-options__fallback">${tx('books.paid.fallback', 'Якщо лист не відкрився, скопіюйте дані та надішліть їх на', 'If email does not open, copy the details and send them to')} <a href="mailto:selinegor22@gmail.com">selinegor22@gmail.com</a> ${tx('books.paid.or', 'або', 'or')} <a href="mailto:shadow@yehorselin.com">shadow@yehorselin.com</a></p>
                <p class="book-send-options__status" role="status"></p>
              </div>
            </section>
          </div>
          <p class="book-purchase-dialog__license">${tx('books.paid.license', 'Покупка надає особисту ліцензію на читання. Перепродаж і публічне поширення файлів не дозволені.', 'Purchase grants a personal reading licence. Resale and public redistribution of the files are not permitted.')}</p>`;

        document.body.appendChild(dialog);
        const close = () => dialog.close ? dialog.close() : dialog.removeAttribute('open');
        dialog.querySelector('.book-purchase-dialog__close').addEventListener('click', close);
        dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
        dialog.addEventListener('close', () => dialog.remove());
        const orderForm = dialog.querySelector('.book-order-form');
        const sendOptions = dialog.querySelector('.book-send-options');
        orderForm.addEventListener('input', () => { sendOptions.hidden = true; });
        orderForm.addEventListener('submit', event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const chosenLanguage = dialog.querySelector('#book-order-language').value;
          const buyerEmail = String(data.get('email') || '').trim();
          const transaction = String(data.get('transaction') || '').trim();
          const method = String(data.get('method') || '').trim();
          const subject = `Blue Room order ${orderCode}`;
          const body = [
            `Order: ${orderCode}`,
            `Book: ${tr(item, 'title')}`,
            `Language: ${chosenLanguage}`,
            `Bundle: PDF + EPUB + FB2`,
            `Price: $${price}`,
            `Payment: ${method}`,
            `Transaction: ${transaction}`,
            `Delivery email: ${buyerEmail}`
          ].join('\n');
          const encodedSubject = encodeURIComponent(subject);
          const encodedBody = encodeURIComponent(body);
          const recipient = 'shadow@yehorselin.com';
          sendOptions.querySelector('[data-send="gmail"]').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}&su=${encodedSubject}&body=${encodedBody}`;
          sendOptions.querySelector('[data-send="outlook"]').href = `https://outlook.live.com/mail/0/deeplink/compose?to=${recipient}&subject=${encodedSubject}&body=${encodedBody}`;
          sendOptions.querySelector('[data-send="mailapp"]').href = `mailto:${recipient}?subject=${encodedSubject}&body=${encodedBody}`;
          const copyButton = sendOptions.querySelector('[data-send="copy"]');
          copyButton.dataset.copyText = `${subject}\n\n${body}\n\nSend to: ${recipient}`;
          sendOptions.hidden = false;
          sendOptions.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
        sendOptions.querySelector('[data-send="copy"]').addEventListener('click', async event => {
          const value = event.currentTarget.dataset.copyText || '';
          const status = sendOptions.querySelector('.book-send-options__status');
          try {
            await navigator.clipboard.writeText(value);
            status.textContent = tx('books.paid.copied', 'Дані скопійовано. Надішліть їх на shadow@yehorselin.com', 'Order details copied. Send them to shadow@yehorselin.com');
          } catch (_) {
            status.textContent = tx('books.paid.copy_failed', 'Не вдалося скопіювати. Виділіть дані вручну або напишіть на shadow@yehorselin.com', 'Could not copy. Select the details manually or email shadow@yehorselin.com');
          }
        });
        if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
      });
    });
  }

  function readingTime(text) {
    const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  function renderArticle(item) {
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const title = escapeHtml(tr(item, 'title'));
    const tag   = escapeHtml(tr(item, 'tag') || item.tag || '');
    const date  = escapeHtml(fmtDate(item.date));
    const body  = tr(item, 'body') || tr(item, 'summary');
    const bodyHtml = window.marked ? window.marked.parse(body || '') : escapeHtml(body).replace(/\n/g, '<br>');
    const mins = readingTime(body);
    const readLbl = escapeHtml(dict['article.readTime'] || 'хв читання');
    const copyLbl = escapeHtml(dict['article.copyLink'] || 'Скопіювати посилання');
    const copiedLbl = escapeHtml(dict['article.linkCopied'] || 'Скопійовано ✓');
    const shareLbl = escapeHtml(dict['article.shareLinkedin'] || 'Поділитися в LinkedIn');
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(location.href)}`;
    const liIcon = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:-2px"><path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2zM8 19H5v-9h3v9zM6.5 8.25a1.75 1.75 0 1 1 1.75-1.75 1.75 1.75 0 0 1-1.75 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0 0 13 14.19V19h-3v-9h2.9v1.3a3.11 3.11 0 0 1 2.7-1.4c1.55 0 3.36.86 3.36 3.66z"/></svg>';
    const cover  = item.cover
      ? `<figure class="prose__hero"><img src="${escapeHtml(item.cover)}" alt=""></figure>`
      : '';
    const sourceLbl = escapeHtml(dict['card.source'] || 'Джерело');
    const source = (item.source || item.source_url)
      ? `<div style="border:1px solid var(--border);border-left:2px solid var(--ice);padding:1rem 1.25rem;margin:2rem 0;background:rgba(15,21,36,.6);font-size:.9rem">
          <div style="font-family:var(--font-mono);font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--ice);margin-bottom:.4rem">${sourceLbl}</div>
          ${item.source ? `<div style="color:var(--cream)">${escapeHtml(tr(item,'source'))}</div>` : ''}
          ${item.source_url ? `<a href="${escapeHtml(item.source_url)}" target="_blank" rel="noopener" style="color:var(--ice-glow);word-break:break-all">${escapeHtml(item.source_url)}</a>` : ''}
        </div>`
      : '';
    const primary = item.source_url
      ? `<p style="text-align:center;margin-top:3rem"><a href="${escapeHtml(item.source_url)}" target="_blank" rel="noopener" class="btn">${escapeHtml(dict['media.readSource']||'Перейти до джерела ↗')}</a></p>`
      : '';
    return `
      <div class="article-meta">
        ${tag ? `<span class="eyebrow">${tag}${date ? ' · ' + date : ''}</span>` : (date ? `<span class="eyebrow">${date}</span>` : '')}
        <h1>${title}</h1>
        <div class="article-utils">
          <span class="article-utils__time">⧗ ${mins} ${readLbl}</span>
          <button class="article-utils__copy" data-copy="${escapeHtml(location.href)}" data-label="${copyLbl}" data-done="${copiedLbl}">📋 ${copyLbl}</button>
          <a class="article-utils__copy article-utils__share" href="${shareUrl}" target="_blank" rel="noopener noreferrer">${liIcon} ${shareLbl}</a>
        </div>
      </div>
      ${cover}
      ${source}
      <div>${bodyHtml}</div>
      ${primary}`;
  }

  function getSlugParam() {
    return new URLSearchParams(location.search).get('slug');
  }

  async function renderListOrArticle(collection, targetSelector, singleTargetSelector, readMoreText) {
    const slug = getSlugParam();
    if (slug && singleTargetSelector) {
      const item = await loadBySlug(collection, slug);
      const target = document.querySelector(singleTargetSelector);
      if (!target) return;
      const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
      target.innerHTML = item ? renderArticle(item) : `<p>${escapeHtml(dict['card.notFound']||'Не знайдено.')} <a href="?">←</a></p>`;
      if (item) document.title = tr(item, 'title') + (LANG()==='en'?' · Yehor Selin':' · Єгор Селін');
      return;
    }
    const items = await listCollection(collection);
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (items.length === 0) {
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:2rem 0">${LANG()==='en'?'No entries yet.':'Поки немає матеріалів.'}</p>`;
      return;
    }
    target.innerHTML = items.map(x => renderCard(x, collection, readMoreText)).join('');
  }

  let __booksState = { current: 'all' };

  async function renderBooks(targetSelector) {
    const items = await listCollection('books');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (items.length === 0) {
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:2rem 0">${LANG()==='en'?'No entries yet.':'Поки немає матеріалів.'}</p>`;
      return;
    }
    const lang = LANG();
    const i18n = (window.__i18nDict && window.__i18nDict[lang]) || {};
    const label = (k, fb) => i18n[k] || fb;
    const CAT_ORDER = ['educational', 'memoir', 'fiction'];

    const counts = { all: items.length };
    items.forEach(it => {
      const c = it.category || 'other';
      counts[c] = (counts[c] || 0) + 1;
    });

    const activeCats = [...CAT_ORDER, ...Object.keys(counts).filter(c => !CAT_ORDER.includes(c) && c !== 'all')];

    const pills = [
      { key: 'all', title: label('books.filter.all', 'Усі') },
      ...activeCats.filter(c => counts[c]).map(c => ({ key: c, title: label('books.cat.' + c, c) }))
    ];

    const pillsHtml = pills.map(p => `
      <button class="filter-pill ${p.key === __booksState.current ? 'active' : ''}" data-cat="${p.key}">
        ${escapeHtml(p.title)}<span class="filter-count">${counts[p.key]}</span>
      </button>
    `).join('');

    const filtered = __booksState.current === 'all' ? items : items.filter(it => (it.category || 'other') === __booksState.current);
    let bodyHtml;
    if (__booksState.current === 'all') {
      bodyHtml = activeCats.filter(c => counts[c]).map(cat => `
        <section class="book-category" style="margin-bottom:5rem">
          <div class="category-header">
            <h2>${escapeHtml(label('books.cat.' + cat, cat))}</h2>
            ${label('books.cat.' + cat + '.desc', '') ? `<p>${escapeHtml(label('books.cat.' + cat + '.desc', ''))}</p>` : ''}
          </div>
          <div class="book-grid">${items.filter(it => (it.category || 'other') === cat).map(renderBookCard).join('')}</div>
        </section>
      `).join('');
    } else {
      const cat = __booksState.current;
      bodyHtml = `
        <div class="category-header">
          ${label('books.cat.' + cat + '.desc', '') ? `<p>${escapeHtml(label('books.cat.' + cat + '.desc', ''))}</p>` : ''}
        </div>
        <div class="book-grid">${filtered.length ? filtered.map(renderBookCard).join('') : `<p class="center" style="grid-column:1/-1;color:var(--text-mute);padding:2rem 0">${escapeHtml(label('books.empty.category', 'Поки що порожньо.'))}</p>`}</div>`;
    }

    target.innerHTML = `<div class="filters">${pillsHtml}</div>${bodyHtml}`;
    bindBookPurchases(target, items);
    if (location.hash.startsWith('#book-')) {
      const anchoredBook = document.querySelector(location.hash);
      if (anchoredBook) requestAnimationFrame(() => anchoredBook.scrollIntoView({ block: 'center' }));
    }

    target.querySelectorAll('.filter-pill').forEach(b => {
      b.addEventListener('click', () => {
        __booksState.current = b.dataset.cat;
        renderBooks(targetSelector);
      });
    });
  }

  async function renderPreview(collection, targetSelector, limit, readMoreText) {
    const items = (await listCollection(collection)).slice(0, limit);
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (items.length === 0) {
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:2rem 0;grid-column:1/-1">Поки що порожньо.</p>`;
      return;
    }
    target.innerHTML = items.map(x => renderCard(x, collection, readMoreText)).join('');
  }

  function renderToolCard(item) {
    const name = escapeHtml(tr(item, 'name') || tr(item, 'title'));
    const cat  = escapeHtml(tr(item, 'category') || item.category || '');
    const desc = escapeHtml(tr(item, 'description') || tr(item, 'summary'));
    const url  = escapeHtml(item.url || '');
    const isOwn = item.own_project ? '<span style="color:var(--cyan);font-family:var(--font-mono);font-size:.7rem;text-transform:uppercase;letter-spacing:.15em;margin-left:.5rem">· мій</span>' : '';
    const detailHref = `tools.html?slug=${encodeURIComponent(item.__slug)}`;
    const hasBody = !!(tr(item, 'body'));
    const primary = hasBody
      ? `<a href="${detailHref}" class="card__link">Читати огляд →</a>`
      : (url ? `<a href="${url}" target="_blank" rel="noopener" class="card__link">Відкрити ↗</a>` : '');
    return `
      <article class="card">
        ${cat ? `<div class="card__tag">${cat}</div>` : ''}
        <h3>${name}${isOwn}</h3>
        <p>${desc}</p>
        ${primary}
      </article>`;
  }

  async function renderTools(targetSelector) {
    const items = await listCollection('tools');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (items.length === 0) {
      target.innerHTML = `<p class="center" style="grid-column:1/-1;color:var(--text-mute);padding:2rem 0">${LANG()==='en'?'No entries yet.':'Поки немає матеріалів.'}</p>`;
      return;
    }
    target.innerHTML = items.map(renderToolCard).join('');
  }

  async function renderToolsListOrArticle(listSelector, articleSelector) {
    const slug = getSlugParam();
    if (slug) {
      const item = await loadBySlug('tools', slug);
      const target = document.querySelector(articleSelector);
      if (!target) return;
      if (!item) { target.innerHTML = `<p>Не знайдено.</p>`; return; }
      const title = escapeHtml(tr(item, 'name') || tr(item, 'title'));
      const cat   = escapeHtml(tr(item, 'category') || item.category || '');
      const body  = tr(item, 'body');
      const bodyHtml = window.marked ? window.marked.parse(body || '') : escapeHtml(body).replace(/\n/g, '<br>');
      const link  = item.url ? `<p style="text-align:center;margin-top:3rem"><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener" class="btn">Перейти до інструменту ↗</a></p>` : '';
      target.innerHTML = `
        <div class="article-meta">
          ${cat ? `<span class="eyebrow">${cat}</span>` : ''}
          <h1>${title}</h1>
        </div>
        <div>${bodyHtml}</div>
        ${link}`;
      document.title = title + (LANG()==='en'?' · Yehor Selin':' · Єгор Селін');
      return;
    }
    await renderTools(listSelector);
  }

  function renderCertCard(item) {
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const title  = escapeHtml(tr(item, 'title') || item.title || '');
    const issuer = escapeHtml(tr(item, 'issuer') || item.issuer || '');
    const date   = escapeHtml(fmtDate(item.date));
    const desc   = escapeHtml(tr(item, 'description'));
    const img    = item.image
      ? `<div class="cert__img"><img src="${escapeHtml(item.image)}" alt="${title}" loading="lazy"></div>`
      : '';
    const verify = item.verify_url
      ? `<a href="${escapeHtml(item.verify_url)}" target="_blank" rel="noopener" class="card__link">${escapeHtml(dict['certs.verify'] || 'Перевірити ↗')}</a>`
      : '';
    const meta = [];
    if (item.credential_id) meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.id']||'ID')}</span><code>${escapeHtml(item.credential_id)}</code></div>`);
    if (item.duration)      meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.duration']||'Тривалість')}</span>${escapeHtml(tr(item,'duration')||item.duration)}</div>`);
    if (item.skills)        meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.skills']||'Навички')}</span>${escapeHtml(item.skills)}</div>`);
    if (item.signed_by)     meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.signed']||'Підпис')}</span>${escapeHtml(item.signed_by)}</div>`);
    const metaBlock = meta.length ? `<div class="cert__meta">${meta.join('')}</div>` : '';
    return `
      <article class="cert">
        ${img}
        <div class="cert__body">
          <div class="card__tag">${issuer}</div>
          <div class="card__date">${date}</div>
          <h3>${title}</h3>
          <p>${desc}</p>
          ${metaBlock}
          ${verify}
        </div>
      </article>`;
  }

  async function renderCertificates(targetSelector) {
    const items = await listCollection('certificates');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (items.length === 0) {
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:2rem 0">${LANG()==='en'?'No entries yet.':'Поки немає матеріалів.'}</p>`;
      return;
    }
    target.innerHTML = items.map(renderCertCard).join('');
  }

  function renderAwardCard(item) {
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const title  = escapeHtml(tr(item, 'title') || item.title || '');
    const issuer = escapeHtml(tr(item, 'issuer') || item.issuer || '');
    const date   = escapeHtml(fmtDate(item.date));
    const reason = escapeHtml(tr(item, 'reason'));
    const rank   = escapeHtml(tr(item, 'recipient_rank') || item.recipient_rank || '');
    const recipient = escapeHtml(tr(item,'recipient'));
    const signedBy  = escapeHtml(tr(item,'signed_by'));
    const occasion  = escapeHtml(tr(item, 'occasion') || item.occasion || '');
    const cid       = escapeHtml(tr(item,'credential_id'));
    const img       = item.image
      ? `<div class="cert__img award__img"><img src="${escapeHtml(item.image)}" alt="${title}" loading="lazy"></div>`
      : '';
    const meta = [];
    if (rank)      meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.rank']||'Звання')}</span>${rank}</div>`);
    if (recipient) meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.recipient']||'Отримувач')}</span>${recipient}</div>`);
    if (occasion)  meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.occasion']||'З нагоди')}</span>${occasion}</div>`);
    if (signedBy)  meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.signed']||'Підпис')}</span>${signedBy}</div>`);
    if (cid)       meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.order']||'Наказ')}</span><code>${cid}</code></div>`);
    return `
      <article class="cert award">
        ${img}
        <div class="cert__body">
          <div class="card__tag">${issuer}</div>
          <div class="card__date">${date}</div>
          <h3>${title}</h3>
          <p><em>«${reason}»</em></p>
          ${meta.length ? `<div class="cert__meta">${meta.join('')}</div>` : ''}
        </div>
      </article>`;
  }

  async function renderAwards(targetSelector) {
    const items = await listCollection('awards');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (!items.length) {
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:2rem 0">Поки що порожньо.</p>`;
      return;
    }
    target.innerHTML = items.map(renderAwardCard).join('');
  }

  function renderMediaCard(item) {
    const title  = escapeHtml(tr(item,'title'));
    const source = escapeHtml(tr(item,'source'));
    const date   = escapeHtml(fmtDate(item.date));
    const summary = escapeHtml(tr(item, 'summary'));
    const url    = escapeHtml(item.url || '');
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const readLbl = escapeHtml(dict['media.readSource'] || 'Читати матеріал ↗');
    let domain = '';
    try { domain = new URL(item.url).hostname.replace(/^www\./, ''); } catch {}
    return `
      <article class="media-card">
        <div class="media-card__meta">
          <span class="media-card__source">${source}</span>
          <span class="media-card__date">${date}</span>
        </div>
        <h3><a href="${url}" target="_blank" rel="noopener">${title}</a></h3>
        <p>${summary}</p>
        <div class="media-card__foot">
          <span class="media-card__domain">${escapeHtml(domain)}</span>
          <a href="${url}" target="_blank" rel="noopener" class="card__link">${readLbl}</a>
        </div>
      </article>`;
  }

  async function renderMediaCoverage(targetSelector) {
    const items = await listCollection('media-coverage');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (!items.length) { target.innerHTML = ''; return; }
    target.innerHTML = items.map(renderMediaCard).join('');
  }

  function renderRecCard(item) {
    const name = escapeHtml(item.author_name || '');
    const role = escapeHtml(item.author_role || '');
    const linkedin = item.author_linkedin ? escapeHtml(item.author_linkedin) : '';
    const date = escapeHtml(fmtDate(item.date));
    const text = escapeHtml(tr(item, 'text') || '').replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>');
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const relKey = 'recs.rel.' + (item.relationship || 'teammate');
    const relLbl = escapeHtml(dict[relKey] || item.relationship || '');
    const initials = name.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
    const avatar = item.author_avatar
      ? `<img src="${escapeHtml(item.author_avatar)}" alt="${name}">`
      : `<span>${initials}</span>`;
    const nameEl = linkedin
      ? `<a href="${linkedin}" target="_blank" rel="noopener">${name}</a>`
      : name;
    return `
      <article class="rec">
        <div class="rec__quote">"</div>
        <div class="rec__body"><p>${text}</p></div>
        <div class="rec__author">
          <div class="rec__avatar">${avatar}</div>
          <div class="rec__meta">
            <div class="rec__name">${nameEl}</div>
            <div class="rec__role">${role}</div>
            <div class="rec__badge">${relLbl} · ${date}</div>
          </div>
        </div>
      </article>`;
  }

  function renderSpeakingCard(item) {
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const title    = escapeHtml(tr(item, 'title') || item.title || '');
    const date     = escapeHtml(fmtDate(item.date));
    const format   = escapeHtml(tr(item, 'format') || item.format || '');
    const audience = escapeHtml(tr(item, 'audience') || item.audience || '');
    const location = escapeHtml(tr(item, 'location') || item.location || '');
    const topic    = escapeHtml(tr(item, 'topic') || item.topic || '');
    const desc     = escapeHtml(tr(item, 'description') || item.description || '');
    const linkRaw  = tr(item, 'link') || item.link || '';
    const link     = linkRaw ? escapeHtml(linkRaw) : '';
    const linkLbl  = escapeHtml(tr(item, 'link_label') || item.link_label || '');
    const images   = Array.isArray(item.images) ? item.images.filter(Boolean) : [];
    const img      = images.length
      ? `<div class="speaking-gallery speaking-gallery--${Math.min(images.length, 3)}">${images.map((src, index) =>
          `<button class="speaking-gallery__item" type="button" aria-label="${title} — ${index + 1}"><img src="${escapeHtml(src)}" alt="${title} — ${index + 1}" loading="lazy"></button>`
        ).join('')}</div>`
      : item.image
        ? `<div class="cert__img award__img"><img src="${escapeHtml(item.image)}" alt="${title}" loading="lazy"></div>`
        : '';
    const meta = [];
    if (format)   meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.format']||'Формат')}</span>${format}</div>`);
    if (audience) meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.audience']||'Аудиторія')}</span>${audience}</div>`);
    if (location) meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.location']||'Локація')}</span>${location}</div>`);
    if (topic)    meta.push(`<div class="cert__meta-row"><span>${escapeHtml(dict['meta.topic']||'Тема')}</span>${topic}</div>`);
    const linkHtml = link
      ? `<p style="margin-top:1rem"><a href="${link}" target="_blank" rel="noopener" style="color:var(--ice);border-bottom:1px solid var(--border-hi)">${linkLbl || link} ↗</a></p>`
      : '';
    return `
      <article class="cert award">
        ${img}
        <div class="cert__body">
          <div class="card__date">${date}</div>
          <h3>${title}</h3>
          <p>${desc.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')}</p>
          ${meta.length ? `<div class="cert__meta">${meta.join('')}</div>` : ''}
          ${linkHtml}
        </div>
      </article>`;
  }

  async function renderSpeaking(targetSelector) {
    const items = await listCollection('speaking');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (!items.length) {
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:2rem 0">Поки що порожньо.</p>`;
      return;
    }
    target.innerHTML = items.map(renderSpeakingCard).join('');
  }

  async function renderRecommendations(targetSelector) {
    const items = await listCollection('recommendations');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (!items.length) {
      const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:2rem 0">${escapeHtml(dict['tools.empty'] || 'Поки що порожньо.')}</p>`;
      return;
    }
    target.innerHTML = items.map(renderRecCard).join('');
  }

  let toolsStackDataCache = null;

  async function renderToolsStack(targetSelector) {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    try {
      if (!toolsStackDataCache) {
        const res = await fetch('content/tools-stack.json?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        toolsStackDataCache = await res.json();
      }
      renderStackHTML(target, toolsStackDataCache);
    } catch (e) {
      console.error('renderToolsStack error:', e);
      const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
      const err = dict['tools.loadError'] || 'Не вдалося завантажити стек.';
      target.innerHTML = '<p class="center" style="color:var(--text-mute)">' + escapeHtml(err) + ' <br><code style="color:var(--red);font-size:.8em">' + escapeHtml(String(e && e.message || e)) + '</code></p>';
    }
  }

  function renderStackHTML(target, data) {
    const lang = LANG();
    const dict = (window.__i18nDict && window.__i18nDict[lang]) || {};
    const T = (k, dflt) => dict[k] || dflt;
    const pickGroup = (c) => (lang === 'en' ? (c.group_en || c.group) : c.group);
    const pickCatTitle = (c) => (lang === 'en' ? (c.title_en || c.title) : c.title);
    const ui = lang === 'en' ? {
      nav: 'Research directions',
      search: 'Search by task, tool or domain…',
      uaOnly: 'Only entries with a Ukrainian description',
      links: 'resources', categories: 'categories', groups: 'directions',
      name: 'Resource', desc: 'What it helps with', link: 'Open',
      empty: 'Nothing matched. Try a shorter query or another direction.'
    } : {
      nav: 'Напрями дослідження',
      search: 'Пошук за завданням, сервісом або доменом…',
      uaOnly: 'Тільки записи з українським описом',
      links: 'ресурсів', categories: 'категорій', groups: 'напрямів',
      name: 'Ресурс', desc: 'Для якого завдання', link: 'Відкрити',
      empty: 'Нічого не знайдено. Спробуйте коротший запит або інший напрям.'
    };

    const groups = {};
    data.categories.forEach(c => {
      const g = pickGroup(c);
      (groups[g] = groups[g] || []).push(c);
    });
    const ordered = data.categories.reduce((acc, c) => {
      const g = pickGroup(c);
      if (!acc.includes(g)) acc.push(g);
      return acc;
    }, []);
    const slugify = (value) => 'tools-' + String(value).toLowerCase().normalize('NFKD').replace(/[^a-z0-9а-яіїєґ]+/gi, '-').replace(/^-|-$/g, '');
    const compact = (value, limit = 190) => {
      const text = String(value || '').replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').replace(/\s+['’]\s*/g, '’').trim();
      if (text.length <= limit) return text;
      const cut = text.slice(0, limit + 1);
      const sentence = cut.lastIndexOf('. ');
      const space = cut.lastIndexOf(' ');
      return cut.slice(0, sentence > limit * .55 ? sentence + 1 : space > 0 ? space : limit).trim() + '…';
    };
    const hasRussianMarkers = (value) => /[ыэъё]/i.test(value || '') || /\b(поиск|проверка|скачивание|архив|база данных|номер телефона|главная страница|исследуйте|смотреть|войны|новости|поезда|корабли|самолётов)\b/i.test(value || '');
    const cleanName = (l, host) => {
      const preferred = lang === 'uk' && l.title_uk ? l.title_uk : (l.real_title || l.title || host);
      const alternative = l.real_title || host;
      let name = lang==='en' && /[а-яіїє]/i.test(preferred) ? host : lang === 'uk' && hasRussianMarkers(preferred) ? alternative : preferred;
      name = String(name || host).replace(/\s+/g, ' ').trim();
      if (lang === 'uk' && hasRussianMarkers(name)) name = host || name;
      if (name.length > 92) {
        const parts = name.split(/\s[|·]\s|\s[-—]\s/).filter(Boolean);
        if (parts[0] && parts[0].length >= 3) name = parts[0];
      }
      return compact(name, 92);
    };
    const purpose = (catTitle, groupTitle) => {
      const cat = String(catTitle).toLowerCase();
      if (lang === 'en') {
        if (/geoint|map|geo/.test(cat)) return 'Maps and geospatial sources for verifying location and spatial context.';
        if (/email|mail/.test(cat)) return 'Search and verification resources for public email-related signals.';
        if (/phone|номер/.test(cat)) return 'Open-source checks for phone numbers and related public signals.';
        if (/username|нік|user/.test(cat)) return 'Cross-platform username search and account correlation.';
        if (/reverse image|photo|image/.test(cat)) return 'Image search and visual-source verification.';
        if (/whois|dns|domain/.test(cat)) return 'Domain, DNS and public infrastructure research.';
        if (/metadata|exif/.test(cat)) return 'Metadata inspection for images, documents and other files.';
        if (/archive/.test(cat)) return 'Archived web pages and historical online content.';
        return `A resource for ${catTitle} within the ${groupTitle} research direction.`;
      }
      if (/geoint|карт|гео/.test(cat)) return 'Карти й геопросторові джерела для перевірки місця та просторового контексту.';
      if (/пошт|email|mail/.test(cat)) return 'Пошук і перевірка відкритих сигналів, пов’язаних з електронною поштою.';
      if (/телефон|номер/.test(cat)) return 'Перевірка телефонних номерів і пов’язаних із ними відкритих сигналів.';
      if (/username|нік|користувач/.test(cat)) return 'Кросплатформний пошук username та зіставлення облікових записів.';
      if (/реверс|фото|зображ/.test(cat)) return 'Пошук зображень і перевірка візуальних джерел.';
      if (/whois|dns|домен/.test(cat)) return 'Дослідження доменів, DNS та публічної цифрової інфраструктури.';
      if (/метадан|exif/.test(cat)) return 'Перегляд метаданих зображень, документів та інших файлів.';
      if (/архів/.test(cat)) return 'Пошук архівних версій вебсторінок та історичного онлайн-контенту.';
      if (/реєстр/.test(groupTitle.toLowerCase())) return `Пошук у відкритих джерелах і реєстрах за напрямом «${catTitle}».`;
      if (/соціаль/.test(groupTitle.toLowerCase())) return `Пошук і перевірка відкритих даних платформи ${catTitle}.`;
      if (/верифікац/.test(groupTitle.toLowerCase())) return `Перевірка цифрових матеріалів за напрямом «${catTitle}».`;
      return `Ресурс для завдань категорії «${catTitle}» у напрямі «${groupTitle}».`;
    };
    const cleanDescription = (l, catTitle, groupTitle) => {
      const raw = lang === 'uk' ? l.description_uk : l.description_en;
      const weak = !raw || l.synth_desc || /^Онлайн-ресурс на\b/i.test(raw) || /�|浜у|涓|蹇/.test(raw) || (lang === 'uk' && hasRussianMarkers(raw));
      return compact(weak ? purpose(catTitle, groupTitle) : raw, 220);
    };
    const safeUrl = (value) => {
      try {
        const url = new URL(value);
        const exposesLookup = /@|%40|(?:\d{1,3}\.){3}\d{1,3}|\/user\/|\/profile\/\d{8,}|\/peer\//i.test(value);
        if (exposesLookup) return url.origin + '/';
        url.search = '';
        url.hash = '';
        return url.toString();
      } catch { return value; }
    };
    const rowHtml = (l, catTitle, groupTitle) => {
      let host = '';
      try { host = new URL(l.url).hostname.replace(/^www\./, ''); } catch {}
      const name = cleanName(l, host);
      const desc = cleanDescription(l, catTitle, groupTitle);
      const href = safeUrl(l.url);
      const searchStr = (name + ' ' + desc + ' ' + host + ' ' + catTitle + ' ' + groupTitle).toLowerCase();
      const hasUk = !!l.description_uk;
      return `
        <tr class="stack__row" data-search="${escapeHtml(searchStr)}" data-has-uk="${hasUk ? '1' : '0'}">
          <td class="stack__name"><span class="stack__name-text">${escapeHtml(name)}</span></td>
          <td class="stack__desc"><span class="stack__desc-text">${escapeHtml(desc)}</span></td>
          <td class="stack__link">
            <a href="${escapeHtml(href)}" target="_blank" rel="noopener nofollow">
              <span class="stack__link-host">${escapeHtml(host)}</span>
              <span class="stack__link-arrow">↗</span>
            </a>
          </td>
        </tr>`;
    };

    const catHtml = (cat, groupTitle, catIndex, groupIndex) => {
      const catTitle = pickCatTitle(cat);
      return `
      <details class="stack__cat" data-cat-title="${escapeHtml(catTitle.toLowerCase())}" ${groupIndex === 0 && catIndex === 0 ? 'open' : ''}>
        <summary class="stack__cat-head">
          <h3>${escapeHtml(catTitle)}</h3>
          <span class="stack__count">${cat.links.length}</span>
        </summary>
        <div class="stack__table-wrap">
          <table class="stack__table">
            <thead>
              <tr>
                <th class="stack__th-name">${escapeHtml(ui.name)}</th>
                <th class="stack__th-desc">${escapeHtml(ui.desc)}</th>
                <th class="stack__th-link">${escapeHtml(ui.link)}</th>
              </tr>
            </thead>
            <tbody>${cat.links.map(l => rowHtml(l, catTitle, groupTitle)).join('')}</tbody>
          </table>
        </div>
      </details>`;
    };

    const html = `
      <div class="stack__workspace">
        <aside class="stack__sidebar" aria-label="${escapeHtml(ui.nav)}">
          <div class="stack__side-head">${escapeHtml(ui.nav)}</div>
          <nav class="stack__nav">
            ${ordered.map((g, idx) => {
              const count = groups[g].reduce((sum, cat) => sum + cat.links.length, 0);
              return `<button type="button" data-target="${escapeHtml(slugify(g))}"><span class="stack__nav-index">${String(idx + 1).padStart(2, '0')}</span><span>${escapeHtml(g)}</span><span class="stack__nav-count">${count}</span></button>`;
            }).join('')}
          </nav>
        </aside>
        <div class="stack__main">
          <div class="stack__meta">
            <div class="stack__search">
              <input type="search" id="stack-search" aria-label="${escapeHtml(ui.search)}" placeholder="${escapeHtml(ui.search)}" autocomplete="off">
            </div>
            <label class="stack__filter"><input type="checkbox" id="ua-only"><span>${escapeHtml(ui.uaOnly)}</span></label>
            <div class="stack__counts">
              <span><strong>${data.total_links}</strong> ${escapeHtml(ui.links)}</span>
              <span><strong>${data.total_categories}</strong> ${escapeHtml(ui.categories)}</span>
              <span><strong>${ordered.length}</strong> ${escapeHtml(ui.groups)}</span>
            </div>
          </div>
          <div class="stack__results">
            ${ordered.map((g, idx) => `
              <section class="stack__group" id="${escapeHtml(slugify(g))}" data-group="${escapeHtml(g.toLowerCase())}">
                <h2 class="stack__group-title"><span>${String(idx + 1).padStart(2, '0')} / ${String(ordered.length).padStart(2, '0')}</span>${escapeHtml(g)}<span>${groups[g].reduce((sum, cat) => sum + cat.links.length, 0)} ${escapeHtml(ui.links)}</span></h2>
                <div class="stack__cats">${groups[g].map((cat, catIndex) => catHtml(cat, g, catIndex, idx)).join('')}</div>
              </section>`).join('')}
            <p class="stack__empty" aria-live="polite">${escapeHtml(ui.empty)}</p>
          </div>
        </div>
      </div>
    `;
    target.innerHTML = html;

    const input = target.querySelector('#stack-search');
    const uaOnly = target.querySelector('#ua-only');
    const empty = target.querySelector('.stack__empty');
    const applyFilter = () => {
      const q = (input.value || '').trim().toLowerCase();
      const ua = !!(uaOnly && uaOnly.checked);
      let totalVisible = 0;
      target.querySelectorAll('.stack__cat').forEach(cat => {
        const catTitle = cat.dataset.catTitle;
        const catMatch = catTitle.includes(q);
        let anyVisible = false;
        cat.querySelectorAll('tr.stack__row').forEach(row => {
          const searchMatch = !q || catMatch || row.dataset.search.includes(q);
          const uaMatch = !ua || row.dataset.hasUk === '1';
          const match = searchMatch && uaMatch;
          row.style.display = match ? '' : 'none';
          if (match) { anyVisible = true; totalVisible += 1; }
        });
        cat.style.display = anyVisible ? '' : 'none';
        if (q && anyVisible) cat.open = true;
      });
      target.querySelectorAll('.stack__group').forEach(g => {
        const anyVisible = Array.from(g.querySelectorAll('.stack__cat')).some(c => c.style.display !== 'none');
        g.style.display = anyVisible ? '' : 'none';
      });
      empty.classList.toggle('is-visible', totalVisible === 0);
    };
    input.addEventListener('input', applyFilter);
    if (uaOnly) uaOnly.addEventListener('change', applyFilter);
    target.querySelectorAll('.stack__nav button').forEach(button => {
      button.addEventListener('click', () => {
        const section = document.getElementById(button.dataset.target);
        if (!section) return;
        target.querySelectorAll('.stack__nav button').forEach(b => b.classList.toggle('is-active', b === button));
        section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  function renderProjectRow(item, idx, total) {
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const L = (k, dflt) => escapeHtml(dict['projects.'+k] || dflt);
    const slug = escapeHtml(item.__slug || '');
    const name = escapeHtml(item.name || '');
    const subtitle = escapeHtml(tr(item, 'subtitle') || '');
    const tag = escapeHtml(item.tag || '');
    const problem = escapeHtml(tr(item, 'problem') || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const highlights = tr(item, 'highlights') || item.highlights_uk || [];
    const forWhom = tr(item, 'for_whom') || item.for_whom_uk || [];
    const cover = item.cover ? `<img src="${escapeHtml(item.cover)}" alt="${name}" loading="lazy">` : '';
    const num = String(idx + 1).padStart(2, '0');
    const totalStr = String(total).padStart(2, '0');
    const chips = highlights.slice(0, 4).map(h => `<span class="proj-chip">${escapeHtml(h)}</span>`).join('');
    const whomShort = forWhom.slice(0, 3).map(w => `<li>${escapeHtml(w)}</li>`).join('');
    const btnRepo = item.repo_url ? `<a href="${escapeHtml(item.repo_url)}" target="_blank" rel="noopener" class="btn btn--sm">${L('repo', 'GitHub ↗')}</a>` : '';
    const btnMore = `<a href="project.html?slug=${slug}" class="btn btn--sm btn--filled">${L('more', 'Подробніше →')}</a>`;

    return `
      <article class="proj-row">
        <a href="project.html?slug=${slug}" class="proj-row__cover">
          <span class="proj-row__num">${num} / ${totalStr}</span>
          ${cover}
        </a>
        <div class="proj-row__body">
          <div class="proj-row__tag">${tag}</div>
          <h2 class="proj-row__name"><a href="project.html?slug=${slug}">${name}</a></h2>
          <p class="proj-row__sub">${subtitle}</p>
          ${problem ? `<p class="proj-row__problem">${problem}</p>` : ''}
          ${whomShort ? `<div class="proj-row__whom-wrap"><span class="proj-row__whom-label">${L('for_whom', 'Для кого')}</span><ul class="proj-row__whom">${whomShort}</ul></div>` : ''}
          ${chips ? `<div class="proj-row__chips">${chips}</div>` : ''}
          <p class="proj-row__status">${escapeHtml(tr(item, 'status') || '')}</p>
          <div class="proj-row__actions">${btnMore}${btnRepo}</div>
        </div>
      </article>`;
  }

  async function renderProjects(targetSelector) {
    const items = await listCollection('projects');
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (!items.length) { target.innerHTML = `<p class="center" style="color:var(--text-mute)">Поки що порожньо.</p>`; return; }
    target.innerHTML = items.map((it, i) => renderProjectRow(it, i, items.length)).join('');
  }

  async function renderProjectDetail(targetSelector, slug) {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    const items = await listCollection('projects');
    const item = items.find(x => x.__slug === slug);
    if (!item) {
      target.innerHTML = `<p class="center" style="color:var(--text-mute);padding:5rem 0">${LANG()==='en'?'Project not found.':'Проєкт не знайдено.'} <a href="projects.html" style="color:var(--ice)">← ${LANG()==='en'?'All projects':'Усі проєкти'}</a></p>`;
      return;
    }
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const L = (k, dflt) => escapeHtml(dict['projects.'+k] || dflt);
    document.title = `${item.name} · ${LANG()==='en'?'Yehor Selin':'Єгор Селін'}`;
    const name = escapeHtml(item.name || '');
    const subtitle = escapeHtml(tr(item, 'subtitle') || '');
    const tag = escapeHtml(item.tag || '');
    const year = escapeHtml(item.year || '');
    const lang = escapeHtml(item.lang || '');
    const license = escapeHtml(item.license || '');
    const desc = escapeHtml(tr(item, 'description') || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const problem = escapeHtml(tr(item, 'problem') || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const status = escapeHtml(tr(item, 'status') || '');
    const highlights = tr(item, 'highlights') || item.highlights_uk || [];
    const forWhom = tr(item, 'for_whom') || item.for_whom_uk || [];
    const howItWorks = tr(item, 'how_it_works') || item.how_it_works_uk || [];
    const features = tr(item, 'features') || item.features_uk || [];
    const cover = item.cover ? `<div class="proj-hero"><img src="${escapeHtml(item.cover)}" alt="${name}" loading="lazy"></div>` : '';
    const screens = (item.screenshots || []).slice(1);
    const screenNames = {
      kiriko: [['Робочий запит','Research query'],['Чернетка звіту','Report draft'],['Експорт','Export']],
      'ua-war': [['Мапа','Map'],['Події на мапі','Mapped reports'],['Зв’язки подій','Event connections'],['Стрічка джерел','Source feed'],['Звіт','Report']],
      'dobri-drony': [['Вхід','Sign in'],['Стрічка повідомлень','Message feed'],['Огляд тональності','Sentiment overview']],
      kagamiid: [['Пошук','Search'],['Пошукові запити','Search queries']],
      'moon-attacks': [['Робочий інтерфейс','Workspace']],
      thundertrace: [['Пошук і результати','Search and results'],['Огляд результатів','Results overview']],
      fbparser: [['Новий аналіз профілю','New profile analysis'],['Пошук зв’язку','Relationship finder']],
      tgparser: [['Граф чатів','Chat graph'],['Розгорнутий граф','Expanded graph'],['Повідомлення автора','Author messages']]
    };
    const en = LANG() === 'en';
    const screenLabel = i => (screenNames[slug]?.[i] || ['Інтерфейс','Interface'])[en ? 1 : 0];
    const shots = screens.length ? `<section class="project-tour" aria-label="${en ? 'Interface walkthrough' : 'Огляд інтерфейсу'}"><h2>${en ? 'See the workflow' : 'Як виглядає робота'}</h2><p class="contact-hint">${en ? 'Screenshots from the project. Select a screen to explore the interface.' : 'Скриншоти проєкту. Оберіть екран, щоб переглянути інтерфейс.'}</p><div class="project-tour__tabs">${screens.map((s,i)=>`<button type="button" data-project-screen="${i}" aria-pressed="${i===0}" aria-controls="project-screen">${String(i+1).padStart(2,'0')} / ${escapeHtml(screenLabel(i))}</button>`).join('')}</div><figure id="project-screen"><a href="${escapeHtml(screens[0])}" target="_blank" rel="noopener"><img src="${escapeHtml(screens[0])}" alt="${name}: ${escapeHtml(screenLabel(0))}" loading="lazy"></a><figcaption>${escapeHtml(screenLabel(0))} · ${en ? 'Open image at full size ↗' : 'Відкрити зображення в повному розмірі ↗'}</figcaption></figure></section>` : '';
    const outputBlock = `<div class="project-output"><h3>${en ? 'What you get' : 'Результат роботи'}</h3><p>${escapeHtml(tr(item,'output') || '')}</p><h3>${en ? 'What needs checking' : 'Що потребує перевірки'}</h3><p>${escapeHtml(tr(item,'limitations') || '')}</p></div>`;
    const chips = highlights.length
      ? `<div class="proj-chips">${highlights.map(h => `<span class="proj-chip">${escapeHtml(h)}</span>`).join('')}</div>` : '';
    const note = escapeHtml(tr(item, 'note') || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const problemBlock = problem
      ? `<div class="proj-problem"><div class="proj-problem__label">${L('problem', 'Проблема')}</div><p>${problem}</p></div>` : '';
    const noteBlock = note
      ? `<div class="proj-note"><div class="proj-note__label">${L('note', 'Позиціонування')}</div><p>${note}</p></div>` : '';
    const howBlock = howItWorks.length
      ? `<div class="proj-block"><h3>${L('how', 'Як працює')}</h3><ol class="proj-steps">${howItWorks.map(s => `<li>${escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</li>`).join('')}</ol></div>` : '';
    const whomBlock = forWhom.length
      ? `<div class="proj-block"><h3>${L('for_whom', 'Для кого')}</h3><ul class="proj-whom">${forWhom.map(w => `<li>${escapeHtml(w)}</li>`).join('')}</ul></div>` : '';
    const featBlock = features.length
      ? `<div class="proj-block"><h3>${L('features', 'Ключові можливості')}</h3><ul class="proj-feat">${features.map(f => `<li>${escapeHtml(f)}</li>`).join('')}</ul></div>` : '';
    const metaRows = [
      year ? `<div class="proj-meta__row"><span>${L('year', 'Рік')}</span>${year}</div>` : '',
      lang ? `<div class="proj-meta__row"><span>${L('stack', 'Стек')}</span>${lang}</div>` : '',
      license ? `<div class="proj-meta__row"><span>${L('license', 'Ліцензія')}</span>${license}</div>` : '',
      status ? `<div class="proj-meta__row"><span>${L('status', 'Статус')}</span>${status}</div>` : '',
    ].filter(Boolean).join('');
    const btnRepo = item.repo_url ? `<a href="${escapeHtml(item.repo_url)}" target="_blank" rel="noopener" class="btn">${L('repo', 'GitHub ↗')}</a>` : '';
    const backLink = `<a href="projects.html" class="proj-back">← ${L('back', 'До списку розробок')}</a>`;

    target.innerHTML = `
      ${backLink}
      <article class="proj-section">
        ${cover}
        <div class="proj-head">
          <div class="card__tag">${tag}</div>
          <h1 class="proj-name">${name}</h1>
          <p class="proj-sub">${subtitle}</p>
          ${chips}
        </div>
        ${problemBlock}
        ${noteBlock}
        ${shots}
        ${outputBlock}
        <div class="proj-grid">
          <div class="proj-grid__main">
            ${howBlock}
            ${whomBlock}
            ${featBlock}
            <p class="proj-desc">${desc}</p>
          </div>
          <aside class="proj-grid__side">
            ${metaRows ? `<div class="proj-meta">${metaRows}</div>` : ''}
            <div class="proj-actions">${btnRepo}<a class="action primary" href="contact.html?topic=development&amp;project=${encodeURIComponent(slug)}#contact-form">${en ? 'Discuss this project ↗' : 'Обговорити проєкт ↗'}</a></div>
          </aside>
        </div>
      </article>
      ${backLink}`;
    target.querySelectorAll('[data-project-screen]').forEach(button => button.addEventListener('click', () => {
      const index = Number(button.dataset.projectScreen);
      target.querySelectorAll('[data-project-screen]').forEach(b => b.setAttribute('aria-pressed',String(b===button)));
      const figure = target.querySelector('#project-screen');
      figure.querySelector('a').href = screens[index];
      figure.querySelector('img').src = screens[index];
      figure.querySelector('img').alt = `${item.name}: ${screenLabel(index)}`;
      figure.querySelector('figcaption').textContent = screenLabel(index) + ' · ' + (en ? 'Open image at full size ↗' : 'Відкрити зображення в повному розмірі ↗');
    }));
  }

  async function renderEducation(targetSelector) {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    const dict = (window.__i18nDict && window.__i18nDict[LANG()]) || {};
    const L = (k, dflt) => escapeHtml(dict['edu.'+k] || dflt);
    const lang = LANG();
    try {
      const res = await fetch('content/osint-education.json?t=' + Date.now(), { cache: 'no-store' });
      const data = await res.json();

      const total = data.groups.reduce((s, g) => s + g.items.length, 0);
      const costLabel   = { free: L('cost.free', 'Безкоштовно'), paid: L('cost.paid', 'Платно') };
      const levelLabel  = { beginner: L('lvl.beginner', 'Початковий'), junior: L('lvl.junior', 'Junior'), advanced: L('lvl.advanced', 'Advanced') };
      const formatLabel = { course: L('fmt.course', 'Курс'), book: L('fmt.book', 'Книга'), workshop: L('fmt.workshop', 'Воркшоп'), ctf: L('fmt.ctf', 'CTF'), reference: L('fmt.reference', 'Довідник') };

      const rowHtml = (it) => {
        const forWhom = (lang === 'uk' ? it.for_whom_uk : it.for_whom_en) || it.for_whom_uk || '';
        const meta    = (lang === 'uk' ? it.meta_uk    : it.meta_en)    || it.meta_uk    || '';
        const search  = (tr(it,'name') + ' ' + tr(it,'provider') + ' ' + it.name + ' ' + forWhom + ' ' + meta).toLowerCase();
        let host = ''; try { host = new URL(it.url).hostname.replace(/^www\./, ''); } catch {}
        return `
          <tr class="edu-row" data-search="${escapeHtml(search)}" data-cost="${escapeHtml(it.cost||'')}" data-level="${escapeHtml(it.level||'')}" data-format="${escapeHtml(it.format||'')}" data-language="${escapeHtml(it.language||'')}">
            <td class="edu-col-name">
              <div class="edu-name">${escapeHtml(tr(it,'name'))}</div>
              <div class="edu-provider">${escapeHtml(tr(it,'provider'))}</div>
            </td>
            <td class="edu-col-whom">${escapeHtml(forWhom)}${meta ? `<div class="edu-meta">${escapeHtml(meta)}</div>` : ''}</td>
            <td class="edu-col-tags">
              <span class="edu-tag edu-tag--${escapeHtml(it.cost)}">${escapeHtml(costLabel[it.cost] || it.cost)}</span>
              <span class="edu-tag">${escapeHtml(levelLabel[it.level] || it.level)}</span>
              <span class="edu-tag">${escapeHtml(formatLabel[it.format] || it.format)}</span>
              <span class="edu-tag edu-tag--lang">${escapeHtml((it.language||'').toUpperCase())}</span>
            </td>
            <td class="edu-col-link">
              <a href="${escapeHtml(it.url)}" target="_blank" rel="noopener nofollow" title="${escapeHtml(host)}">
                <span>${escapeHtml(host)}</span>
                <span class="edu-arrow">↗</span>
              </a>
            </td>
          </tr>`;
      };

      const groupHtml = (g) => {
        const title = lang === 'uk' ? (g.title_uk || g.title_en) : (g.title_en || g.title_uk);
        return `
          <section class="edu-group" data-group="${escapeHtml(g.id)}">
            <div class="edu-group__head">
              <h2>${escapeHtml(title)}</h2>
              <span class="edu-count">${g.items.length}</span>
            </div>
            <div class="edu-table-wrap">
              <table class="edu-table">
                <thead>
                  <tr>
                    <th class="edu-th-name">${L('col.name', 'Назва / провайдер')}</th>
                    <th class="edu-th-whom">${L('col.whom', 'Для кого')}</th>
                    <th class="edu-th-tags">${L('col.tags', 'Теги')}</th>
                    <th class="edu-th-link">${L('col.link', 'Посилання')}</th>
                  </tr>
                </thead>
                <tbody>${g.items.map(rowHtml).join('')}</tbody>
              </table>
            </div>
          </section>`;
      };

      const html = `
        <div class="edu-meta-bar">
          <div class="edu-counts">
            <span><strong>${total}</strong> ${L('resources', 'ресурсів')}</span>
            <span><strong>${data.groups.length}</strong> ${L('groups', 'категорій')}</span>
          </div>
          <div class="edu-filters">
            <select id="edu-cost">
              <option value="">${L('filter.cost.all', 'Ціна: усі')}</option>
              <option value="free">${L('filter.cost.free', 'Тільки безкоштовні')}</option>
              <option value="paid">${L('filter.cost.paid', 'Тільки платні')}</option>
            </select>
            <select id="edu-level">
              <option value="">${L('filter.level.all', 'Рівень: усі')}</option>
              <option value="beginner">${L('lvl.beginner', 'Початковий')}</option>
              <option value="junior">${L('lvl.junior', 'Junior')}</option>
              <option value="advanced">${L('lvl.advanced', 'Advanced')}</option>
            </select>
            <select id="edu-format">
              <option value="">${L('filter.format.all', 'Формат: усі')}</option>
              <option value="course">${L('fmt.course', 'Курс')}</option>
              <option value="book">${L('fmt.book', 'Книга')}</option>
              <option value="workshop">${L('fmt.workshop', 'Воркшоп')}</option>
              <option value="ctf">${L('fmt.ctf', 'CTF')}</option>
              <option value="reference">${L('fmt.reference', 'Довідник')}</option>
            </select>
            <input type="search" id="edu-search" placeholder="${L('search', 'Пошук: назва, провайдер…')}" autocomplete="off">
          </div>
        </div>
        ${data.groups.map(groupHtml).join('')}`;
      target.innerHTML = html;

      const sel = (id) => target.querySelector('#' + id);
      const inputs = [sel('edu-cost'), sel('edu-level'), sel('edu-format'), sel('edu-search')];
      const apply = () => {
        const q      = (sel('edu-search').value || '').trim().toLowerCase();
        const cost   = sel('edu-cost').value;
        const level  = sel('edu-level').value;
        const format = sel('edu-format').value;
        target.querySelectorAll('.edu-group').forEach(g => {
          let any = false;
          g.querySelectorAll('tr.edu-row').forEach(row => {
            const match = (!q || row.dataset.search.includes(q))
              && (!cost || row.dataset.cost === cost)
              && (!level || row.dataset.level === level)
              && (!format || row.dataset.format === format);
            row.style.display = match ? '' : 'none';
            if (match) any = true;
          });
          g.style.display = any ? '' : 'none';
        });
      };
      inputs.forEach(i => i && i.addEventListener('input', apply));
      inputs.forEach(i => i && i.addEventListener('change', apply));
    } catch (e) {
      console.error('renderEducation error:', e);
      target.innerHTML = '<p class="center" style="color:var(--text-mute)">Не вдалося завантажити ресурси.</p>';
    }
  }

  window.YSContent = { renderListOrArticle, renderBooks, renderPreview, renderTools, renderToolsListOrArticle, renderCertificates, renderAwards, renderMediaCoverage, renderRecommendations, renderToolsStack, renderProjects, renderProjectDetail, renderSpeaking, renderEducation };
})();
