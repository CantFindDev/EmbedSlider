(() => {
  const track = document.querySelector('#sliderTrack');
  const dots = document.querySelector('#sliderDots');
  const counter = document.querySelector('#sliderCounter');
  const footer = document.querySelector('.slider__footer');
  const slider = document.querySelector('.slider');
  const message = document.querySelector('#sliderMessage');
  const previous = document.querySelector('#previousButton');
  const next = document.querySelector('#nextButton');
  const AUTO_PLAY_DELAY = 5000;
  const settings = {
    autoPlay: true,
    pauseAutoPlayOnVideo: true,
    slideDuration: AUTO_PLAY_DELAY,
    transitionDuration: 520,
    pauseOnHover: true,
    showArrows: true,
    showDots: true,
    showCounter: true,
    showFooter: true,
    showFooterBackground: true,
    showImageOverlay: true,
    sliderMaxWidth: '1200px',
    sliderAspectRatio: '16 / 7',
    sliderAspectRatioMobile: '4 / 3',
    sliderBorderRadius: '18px',
    sliderBackground: '#101114',
    sliderShadow: '0 14px 36px rgb(0 0 0 / 28%)',
    footerHeight: '42px',
    footerPaddingX: '18px',
    footerBackground: '#101114',
    arrowSize: '44px',
    arrowSizeMobile: '38px',
    arrowBorderRadius: '50%',
    arrowColor: '#ffffff',
    arrowBackground: 'rgb(10 10 12 / 48%)',
    arrowHoverBackground: 'rgb(10 10 12 / 78%)',
    arrowFontSize: '38px',
    arrowFontSizeMobile: '32px',
    arrowOffsetY: '-2px',
    dotSize: '7px',
    dotActiveWidth: '22px',
    dotBorderRadius: '100px',
    dotGap: '7px',
    dotColor: '#5c5f66',
    dotActiveColor: '#ffffff',
    counterColor: '#b8bac0',
    counterFontSize: '12px'
  };
  let slides = [];
  let current = 0;
  let timer;
  let startX;
  let playingVideos = 0;

  const ytScript = document.createElement('script');
  ytScript.src = 'https://www.youtube.com/iframe_api';
  document.head.append(ytScript);

  let ytPlayersToInit = [];
  const ytPlayers = [];
  window.onYouTubeIframeAPIReady = () => {
    ytPlayersToInit.forEach(initYTPlayer);
    ytPlayersToInit = [];
  };

  const initYTPlayer = (frame) => {
    let isPlaying = false;
    const player = new window.YT.Player(frame, {
      events: {
        'onStateChange': (event) => {
          if (event.data === 1 && !isPlaying) {
            isPlaying = true;
            playingVideos++;
          } else if (event.data !== 1 && isPlaying) {
            isPlaying = false;
            playingVideos = Math.max(0, playingVideos - 1);
          }
        }
      }
    });
    ytPlayers.push(player);
  };

  const setMessage = (text) => {
    message.textContent = text;
    message.hidden = !text;
  };

  const goTo = (index, restartTimer = true) => {
    if (!slides.length) return;
    document.querySelectorAll('.slider__slide video').forEach(v => v.pause());
    ytPlayers.forEach(p => { if (typeof p.pauseVideo === 'function') p.pauseVideo(); });
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', i === current));
    counter.textContent = `${current + 1} / ${slides.length}`;
    if (restartTimer) startAutoPlay();
  };

  const startAutoPlay = () => {
    clearInterval(timer);
    if (settings.autoPlay && slides.length > 1) {
      timer = setInterval(() => {
        if (settings.pauseAutoPlayOnVideo && playingVideos > 0) return;
        if (settings.pauseOnHover && document.querySelector('.slider').matches(':hover')) return;
        goTo(current + 1, false);
      }, settings.slideDuration);
    }
  };

  const youtubeEmbedUrl = (url) => {
    try {
      const parsed = new URL(url);
      let id = '';
      if (parsed.hostname === 'youtu.be') id = parsed.pathname.slice(1);
      if (parsed.hostname.endsWith('youtube.com')) id = parsed.searchParams.get('v') || parsed.pathname.split('/').filter(Boolean).pop();
      return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&enablejsapi=1` : url;
    } catch { return url; }
  };

  const getOrder = (source) => {
    const match = source.match(/^(\d+)_/);
    return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
  };

  const toSlide = async (source) => {
    const extension = source.split('.').pop().toLowerCase();
    const order = getOrder(source);
    if (extension !== 'txt') return { type: 'image', image: `resources/${source}`, alt: source.replace(/^\d+_/, '').replace(/\.[^.]+$/, ''), order, source };
    const response = await fetch(`resources/${source}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`The link file ${source} could not be loaded.`);
    const url = (await response.text()).trim();
    const type = /\.(mp4|webm|ogg)(?:[?#]|$)/i.test(url) ? 'video' : 'embed';
    return { type, url, alt: source.replace(/^\d+_/, '').replace(/\.[^.]+$/, ''), order, source };
  };

  const render = () => {
    track.replaceChildren();
    dots.replaceChildren();
    slides.forEach((slide, index) => {
      const item = document.createElement('article');
      item.className = 'slider__slide';
      if (slide.type === 'video') {
        const video = document.createElement('video');
        video.src = slide.url;
        video.controls = true;
        video.preload = index === 0 ? 'metadata' : 'none';
        video.addEventListener('play', () => playingVideos++);
        video.addEventListener('pause', () => playingVideos = Math.max(0, playingVideos - 1));
        video.addEventListener('ended', () => playingVideos = Math.max(0, playingVideos - 1));
        item.append(video);
      } else if (slide.type === 'embed') {
        const frame = document.createElement('iframe');
        frame.src = youtubeEmbedUrl(slide.url);
        frame.title = slide.alt || `Video ${index + 1}`;
        frame.loading = index === 0 ? 'eager' : 'lazy';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.allowFullscreen = true;
        item.append(frame);
        if (window.YT && window.YT.Player) initYTPlayer(frame);
        else ytPlayersToInit.push(frame);
      } else {
        const image = document.createElement('img');
        image.src = slide.image;
        image.alt = slide.alt || `Slayt ${index + 1}`;
        image.loading = index === 0 ? 'eager' : 'lazy';
        const link = document.createElement('a');
        link.href = slide.link || '#';
        link.target = '_top';
        link.rel = 'noopener';
        link.append(image);
        if (slide.link) item.append(link); else item.append(image);
      }
      track.append(item);

      const dot = document.createElement('button');
      dot.className = 'slider__dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      dot.addEventListener('click', () => goTo(index));
      dots.append(dot);
    });
    previous.hidden = !settings.showArrows;
    next.hidden = !settings.showArrows;
    dots.hidden = !settings.showDots;
    counter.hidden = !settings.showCounter;
    footer.hidden = !settings.showFooter || (!settings.showDots && !settings.showCounter);
    goTo(0);
  };

  previous.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));

  track.addEventListener('touchstart', (event) => { startX = event.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (event) => {
    if (startX == null) return;
    const delta = event.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 40) goTo(current + (delta < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  const loadConfig = async () => {
    const response = await fetch(`resources/Core/config.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) return;
    const config = await response.json();
    for (const key of Object.keys(settings)) {
      if (config[key] !== undefined) {
        if (typeof settings[key] === 'boolean') {
          settings[key] = config[key] === true || config[key] === 'true';
        } else if (typeof settings[key] === 'number') {
          settings[key] = Number(config[key]) || settings[key];
        } else {
          settings[key] = String(config[key]);
        }
      }
    }
    settings.slideDuration = Math.max(1000, settings.slideDuration);
    settings.transitionDuration = Math.max(0, settings.transitionDuration);
    track.style.setProperty('--transition-duration', `${settings.transitionDuration}ms`);
    const styles = {
      '--slider-max-width': settings.sliderMaxWidth,
      '--slider-aspect-ratio': settings.sliderAspectRatio,
      '--slider-aspect-ratio-mobile': settings.sliderAspectRatioMobile,
      '--slider-radius': settings.sliderBorderRadius,
      '--slider-background': settings.sliderBackground,
      '--slider-shadow': settings.sliderShadow,
      '--footer-height': settings.footerHeight,
      '--footer-padding-x': settings.footerPaddingX,
      '--footer-background': settings.footerBackground,
      '--arrow-size': settings.arrowSize,
      '--arrow-size-mobile': settings.arrowSizeMobile,
      '--arrow-radius': settings.arrowBorderRadius,
      '--arrow-color': settings.arrowColor,
      '--arrow-background': settings.arrowBackground,
      '--arrow-hover-background': settings.arrowHoverBackground,
      '--arrow-font-size': settings.arrowFontSize,
      '--arrow-font-size-mobile': settings.arrowFontSizeMobile,
      '--arrow-offset-y': settings.arrowOffsetY,
      '--dot-size': settings.dotSize,
      '--dot-active-width': settings.dotActiveWidth,
      '--dot-radius': settings.dotBorderRadius,
      '--dot-gap': settings.dotGap,
      '--dot-color': settings.dotColor,
      '--dot-active-color': settings.dotActiveColor,
      '--counter-color': settings.counterColor,
      '--counter-font-size': settings.counterFontSize
    };
    for (const [name, value] of Object.entries(styles)) slider.style.setProperty(name, value);
    slider.classList.toggle('slider--no-footer-background', !settings.showFooterBackground);
    slider.classList.toggle('slider--no-image-overlay', !settings.showImageOverlay);
  };

  const loadSlides = async () => {
    const response = await fetch(`resources/Core/slides.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('The slide list could not be loaded.');
    const data = await response.json();
    slides = await Promise.all(data.slides.map(toSlide));
    slides = slides.filter((slide) => slide.type === 'image' || slide.url).sort((a, b) => a.order - b.order || a.source.localeCompare(b.source, undefined, { numeric: true }));
    if (!slides.length) setMessage('Add at least one image or link file beginning with 0_ to the resources folder.');
    else render();
  };

  loadConfig().then(loadSlides).catch(() => setMessage('The slider resources could not be loaded. Check resources/Core/slides.json and config.json.'));
})();
