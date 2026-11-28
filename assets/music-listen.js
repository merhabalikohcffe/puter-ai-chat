/* In-page Spotify Embed for PuterChat; relies on Spotify's official embedded player. */
(() => {
  'use strict';

  VIEWS.music = ['Şarkı dinle', 'Spotify müziğini bu sayfada dinle'];
  const strings = [
    ...VIEWS.music,
    'Spotify', 'Şarkıları', 'bu sayfada dinle.',
    'Bir Spotify bağlantısını yapıştırıp parçayı, albümü veya çalma listesini burada aç.',
    'Spotify parça, albüm, çalma listesi veya podcast bağlantısı',
    'Spotify bağlantısını buraya yapıştır', 'Dinlemeyi başlat', 'Oynatıcı', 'Temizle',
    'Buraya bir Spotify bağlantısı girerek dinlemeyi başlat.',
    'Spotify oynatıcısı burada gösterilecek. Dışarı yönlendirme yapmadan dinleyebilirsin.',
    'Nasıl kullanılır',
    'Spotify’dan bir parça, albüm, çalma listesi veya podcast için bağlantıyı kopyala.',
    'Bağlantıyı kutuya yapıştırıp “Dinlemeyi başlat” düğmesine bas.',
    'Oynatma, Spotify’ın hesabına, içeriğe ve bölgeye göre belirlediği erişim koşullarına bağlıdır.',
    'Bu bölüm resmî Spotify gömme oynatıcısını kullanır; arama kataloğu/API anahtarı eklenmemiştir.',
    'GitHub örneği: spotify-embed · MIT lisansı (React bileşeni)',
    'Geçerli bir Spotify bağlantısı veya URI gir.',
    'Spotify bağlantısı tanınmadı. Parça, albüm, çalma listesi, sanatçı ya da podcast bağlantısını kullan.',
    'Spotify oynatıcı yüklenemedi. Bağlantıyı kontrol edip yeniden dene.',
    'Spotify oynatıcı hazır.', 'Spotify oynatıcı',
    'Şarkı bağlantısı veya çalma listesi ekleyerek başla.'
  ];
  if (Array.isArray(DYN)) DYN.push(...strings);

  const section = document.createElement('section');
  section.className = 'view';
  section.id = 'view-music';
  section.innerHTML = `
    <div class="inner music-inner">
      <header>
        <p class="eyebrow">Şarkı dinle</p>
        <h1 class="hero">Şarkıları <mark>bu sayfada</mark> dinle.</h1>
        <p class="lede">Bir Spotify bağlantısını yapıştırıp parçayı, albümü veya çalma listesini burada aç.</p>
      </header>
      <form class="card" id="music-form" autocomplete="off">
        <div class="field">
          <label for="spotify-link">Spotify parça, albüm, çalma listesi veya podcast bağlantısı</label>
          <div class="music-search-row">
            <input id="spotify-link" type="text" inputmode="url" placeholder="https://open.spotify.com/track/…" aria-label="Spotify bağlantısını buraya yapıştır">
            <button class="btn primary" type="submit">Dinlemeyi başlat</button>
          </div>
          <p class="hint" id="music-msg" role="status" aria-live="polite">Geçerli bir Spotify bağlantısı veya URI gir.</p>
        </div>
      </form>
      <div class="music-grid">
        <section class="card">
          <div class="row" style="justify-content:space-between">
            <h2 class="sec">Oynatıcı</h2>
            <button class="btn sm" id="music-clear" type="button">Temizle</button>
          </div>
          <div class="music-player-slot" id="music-player-slot" aria-label="Spotify oynatıcı">
            <div class="music-empty"><span class="music-empty-icon" aria-hidden="true">♫</span><p>Şarkı bağlantısı veya çalma listesi ekleyerek başla.</p></div>
          </div>
          <p class="hint music-note">Spotify oynatıcısı burada gösterilecek. Dışarı yönlendirme yapmadan dinleyebilirsin.</p>
        </section>
        <aside class="card">
          <h2 class="sec">Nasıl kullanılır</h2>
          <ol class="music-steps">
            <li>Spotify’dan bir parça, albüm, çalma listesi veya podcast için bağlantıyı kopyala.</li>
            <li>Bağlantıyı kutuya yapıştırıp “Dinlemeyi başlat” düğmesine bas.</li>
          </ol>
          <p class="hint">Oynatma, Spotify’ın hesabına, içeriğe ve bölgeye göre belirlediği erişim koşullarına bağlıdır.</p>
          <p class="hint">Bu bölüm resmî Spotify gömme oynatıcısını kullanır; arama kataloğu/API anahtarı eklenmemiştir.</p>
          <a class="music-credit" href="https://github.com/Gabb-c/spotify-embed" target="_blank" rel="noopener noreferrer">GitHub örneği: spotify-embed · MIT lisansı (React bileşeni)</a>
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
    nav.dataset.view = 'music';
    nav.setAttribute('aria-label', 'Şarkı dinle');
    const icon = document.createElement('span');
    icon.textContent = '♫';
    const label = document.createElement('b');
    label.textContent = 'Şarkı dinle';
    nav.append(icon, label);
    nav.addEventListener('click', () => show('music'));
    const before = rail.querySelector('.nav[data-view="cube"]');
    rail.insertBefore(nav, before || null);
  }

  const drawer = document.querySelector('#drawer');
  if (drawer) {
    const nav = document.createElement('button');
    nav.className = 'dit';
    nav.type = 'button';
    nav.dataset.go = 'music';
    const icon = document.createElement('span');
    icon.textContent = '♫';
    const label = document.createTextNode('Şarkı dinle');
    nav.append(icon, label);
    nav.addEventListener('click', () => {
      show('music');
      drawer.hidden = true;
    });
    const before = drawer.querySelector('.dit[data-go="cube"]');
    drawer.insertBefore(nav, before || null);
  }

  const form = section.querySelector('#music-form');
  const input = section.querySelector('#spotify-link');
  const slot = section.querySelector('#music-player-slot');
  const message = section.querySelector('#music-msg');
  const resourceTypes = new Set(['track', 'album', 'playlist', 'artist', 'show', 'episode']);
  const spotifyIdPattern = /^[A-Za-z0-9]{22}$/;
  let currentResource = null;

  function parseSpotifyResource(value) {
    const raw = String(value || '').trim();
    const uri = /^spotify:(track|album|playlist|artist|show|episode):([A-Za-z0-9]{22})$/i.exec(raw);
    if (uri) return { type: uri[1].toLowerCase(), id: uri[2] };

    let url;
    try {
      url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    } catch {
      return null;
    }
    if (url.protocol !== 'https:' || url.hostname.toLowerCase().replace(/^www\./, '') !== 'open.spotify.com') return null;

    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'embed') parts.shift();
    const type = String(parts[0] || '').toLowerCase();
    const id = parts[1] || '';
    if (!resourceTypes.has(type) || !spotifyIdPattern.test(id)) return null;
    return { type, id };
  }

  function setMessage(text, isError = false) {
    message.textContent = trUI(text);
    message.classList.toggle('err', isError);
  }

  function emptyPlayer() {
    const empty = document.createElement('div');
    empty.className = 'music-empty';
    const icon = document.createElement('span');
    icon.className = 'music-empty-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '♫';
    const text = document.createElement('p');
    text.textContent = trUI('Şarkı bağlantısı veya çalma listesi ekleyerek başla.');
    empty.append(icon, text);
    return empty;
  }

  function loadResource(resource) {
    const iframe = document.createElement('iframe');
    const theme = document.documentElement.dataset.theme === 'dark' ? 0 : 1;
    iframe.src = `https://open.spotify.com/embed/${resource.type}/${resource.id}?utm_source=generator&theme=${theme}`;
    iframe.title = `${trUI('Spotify oynatıcı')} — ${resource.type}`;
    iframe.width = '100%';
    iframe.height = resource.type === 'track' || resource.type === 'episode' ? '152' : '352';
    iframe.setAttribute('frameborder', '0');
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
    iframe.setAttribute('loading', 'lazy');
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.addEventListener('load', () => setMessage('Spotify oynatıcı hazır.'));
    iframe.addEventListener('error', () => setMessage('Spotify oynatıcı yüklenemedi. Bağlantıyı kontrol edip yeniden dene.', true));
    slot.replaceChildren(iframe);
    currentResource = resource;
    setMessage('Spotify oynatıcı hazır.');
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const resource = parseSpotifyResource(input.value);
    if (!resource) {
      setMessage('Spotify bağlantısı tanınmadı. Parça, albüm, çalma listesi, sanatçı ya da podcast bağlantısını kullan.', true);
      input.focus();
      return;
    }
    loadResource(resource);
  });

  section.querySelector('#music-clear').addEventListener('click', () => {
    currentResource = null;
    input.value = '';
    slot.replaceChildren(emptyPlayer());
    setMessage('Geçerli bir Spotify bağlantısı veya URI gir.');
  });

  document.addEventListener('site-language-changed', () => {
    if (!currentResource) return;
    const iframe = slot.querySelector('iframe');
    if (iframe) iframe.title = `${trUI('Spotify oynatıcı')} — ${currentResource.type}`;
  });

  scanUI();
  if (UIL.code !== 'tr') setLang(UIL.code);
  if (location.hash.slice(1) === 'music') show('music');
})();
