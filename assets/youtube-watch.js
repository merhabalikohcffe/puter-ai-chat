/* YouTube watch view for PuterChat; embeds via paulirish/lite-youtube-embed (Apache-2.0). */
(() => {
  'use strict';

  VIEWS.youtube = ['Video izle', 'YouTube videolarını ara ve izle'];
  const strings = [
    ...VIEWS.youtube,
    'YouTube', 'YouTube bağlantısı veya video kimliği', 'Videoyu aç', "YouTube'da ara",
    'YouTube video bağlantısını veya 11 karakterlik video kimliğini gir.',
    'Video bağlantısı veya video kimliği ekleyerek başla.',
    'YouTube oynatıcı yüklenemedi.', 'Videoyu oynat', 'YouTube videosu',
    'Oynatma çerçevesi, oynat düğmesine tıklayınca yüklenir. Küçük resim YouTube’dan alınır.',
    'Kullanım', 'Video bağlantısını ya da video kimliğini yaz.',
    'Videoyu aç düğmesine bas.', 'Önizlemedeki oynat simgesine tıkla.',
    'Gömülmesine izin verilmeyen bazı videolar burada oynatılamaz.',
    'Oynatıcı kodu: Lite YouTube Embed · GitHub · Apache 2.0',
    'Video hazır.', 'Geçerli bir YouTube bağlantısı veya video kimliği gir.'
  ];
  if (Array.isArray(DYN)) DYN.push(...strings);

  const section = document.createElement('section');
  section.className = 'view';
  section.id = 'view-youtube';
  section.innerHTML = `
    <div class="inner">
      <header>
        <p class="eyebrow">Video izle</p>
        <h1 class="hero">YouTube <mark>videolarını</mark> izle.</h1>
        <p class="lede">YouTube’da ara veya bir video bağlantısı yapıştırıp bu sayfada oynat.</p>
      </header>
      <form class="card" id="yt-form" autocomplete="off">
        <div class="field">
          <label for="yt-input">YouTube bağlantısı veya video kimliği</label>
          <div class="yt-search-row">
            <input id="yt-input" type="text" placeholder="https://www.youtube.com/watch?v=…" aria-label="YouTube bağlantısı veya video kimliği">
            <button class="btn primary" type="submit">Videoyu aç</button>
            <button class="btn" id="yt-search" type="button">YouTube'da ara</button>
          </div>
          <p class="hint" id="yt-msg" role="status" aria-live="polite">Geçerli bir YouTube bağlantısı veya video kimliği gir.</p>
        </div>
      </form>
      <div class="yt-grid">
        <section class="card">
          <div class="row" style="justify-content:space-between">
            <h2 class="sec">Oynatıcı</h2>
            <button class="btn sm" id="yt-clear" type="button">Temizle</button>
          </div>
          <div class="yt-player-slot" id="yt-player-slot" aria-label="YouTube video oynatıcı">
            <div class="yt-empty"><span class="yt-empty-icon" aria-hidden="true">▶</span><p>Video bağlantısı veya video kimliği ekleyerek başla.</p></div>
          </div>
          <p class="hint" style="margin-bottom:0">Oynatma çerçevesi, oynat düğmesine tıklayınca yüklenir. Küçük resim YouTube’dan alınır.</p>
        </section>
        <aside class="card">
          <h2 class="sec">Kullanım</h2>
          <ol class="yt-steps">
            <li>Video bağlantısını ya da video kimliğini yaz.</li>
            <li>Videoyu aç düğmesine bas.</li>
            <li>Önizlemedeki oynat simgesine tıkla.</li>
          </ol>
          <p class="hint">Gömülmesine izin verilmeyen bazı videolar burada oynatılamaz.</p>
          <a class="yt-credit" href="https://github.com/paulirish/lite-youtube-embed" target="_blank" rel="noopener noreferrer">Oynatıcı kodu: Lite YouTube Embed · GitHub · Apache 2.0</a>
        </aside>
      </div>
    </div>`;

  const cubeView = document.querySelector('#view-cube');
  if (cubeView) cubeView.before(section);

  const rail = document.querySelector('.rail');
  if (rail) {
    const nav = document.createElement('button');
    nav.className = 'nav';
    nav.type = 'button';
    nav.dataset.view = 'youtube';
    nav.setAttribute('aria-label', 'Video izle');
    const icon = document.createElement('span');
    icon.textContent = '▶';
    const label = document.createElement('b');
    label.textContent = 'Video izle';
    nav.append(icon, label);
    nav.addEventListener('click', () => show('youtube'));
    const before = rail.querySelector('.nav[data-view="cube"]');
    rail.insertBefore(nav, before || null);
  }

  const drawer = document.querySelector('#drawer');
  if (drawer) {
    const nav = document.createElement('button');
    nav.className = 'dit';
    nav.type = 'button';
    nav.dataset.go = 'youtube';
    const icon = document.createElement('span');
    icon.textContent = '▶';
    const label = document.createTextNode('Video izle');
    nav.append(icon, label);
    nav.addEventListener('click', () => {
      show('youtube');
      drawer.hidden = true;
    });
    const before = drawer.querySelector('.dit[data-go="cube"]');
    drawer.insertBefore(nav, before || null);
  }

  const form = section.querySelector('#yt-form');
  const input = section.querySelector('#yt-input');
  const slot = section.querySelector('#yt-player-slot');
  const message = section.querySelector('#yt-msg');
  const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
  let currentVideoId = '';

  function parseYouTubeId(value) {
    const raw = String(value || '').trim();
    if (videoIdPattern.test(raw)) return raw;
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      if (!['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host)) return '';
      let id = '';
      if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
      else if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
      else id = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/)?.[1] || '';
      return videoIdPattern.test(id) ? id : '';
    } catch {
      return '';
    }
  }

  function setMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle('err', isError);
  }

  function emptyPlayer() {
    const empty = document.createElement('div');
    empty.className = 'yt-empty';
    const icon = document.createElement('span');
    icon.className = 'yt-empty-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '▶';
    const text = document.createElement('p');
    text.textContent = 'Video bağlantısı veya video kimliği ekleyerek başla.';
    empty.append(icon, text);
    return empty;
  }

  function playVideo(id) {
    if (!customElements.get('lite-youtube')) {
      setMessage('YouTube oynatıcı yüklenemedi.', true);
      return;
    }
    currentVideoId = id;
    const player = document.createElement('lite-youtube');
    player.setAttribute('videoid', id);
    player.setAttribute('title', `${trUI('YouTube videosu')} ${id}`);
    player.setAttribute('playlabel', trUI('Videoyu oynat'));
    slot.replaceChildren(player);
    setMessage('Video hazır.');
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const id = parseYouTubeId(input.value);
    if (!id) {
      setMessage('Geçerli bir YouTube bağlantısı veya video kimliği gir.', true);
      return;
    }
    playVideo(id);
  });

  section.querySelector('#yt-search').addEventListener('click', () => {
    const query = input.value.trim();
    if (!query) {
      setMessage('Geçerli bir YouTube bağlantısı veya video kimliği gir.', true);
      input.focus();
      return;
    }
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
  });

  section.querySelector('#yt-clear').addEventListener('click', () => {
    currentVideoId = '';
    input.value = '';
    slot.replaceChildren(emptyPlayer());
    setMessage('Geçerli bir YouTube bağlantısı veya video kimliği gir.');
  });

  document.addEventListener('site-language-changed', () => {
    if (!currentVideoId) return;
    const player = slot.querySelector('lite-youtube');
    if (!player) return;
    player.playLabel = trUI('Videoyu oynat');
    player.dataset.title = `${trUI('YouTube videosu')} ${currentVideoId}`;
    const hiddenLabel = player.querySelector('.lyt-visually-hidden');
    if (hiddenLabel) hiddenLabel.textContent = trUI('Videoyu oynat');
  });

  scanUI();
  if (UIL.code !== 'tr') setLang(UIL.code);
  if (location.hash.slice(1) === 'youtube') show('youtube');
})();
