document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const navIndicator = document.getElementById('navIndicator');
  const navSectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]:not(.mobile-nav-cta)'));
  const trackedSections = navSectionLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  // Navbar Indicator & Scroll Spy
  const moveIndicatorTo = (link) => {
    if (!navIndicator || !link || window.innerWidth <= 720) return;
    const navRect = link.parentElement.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    navIndicator.style.width = `${Math.max(16, linkRect.width - 24)}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - navRect.left + 12}px)`;
    navIndicator.style.opacity = '1';
  };

  const updateScrollSpy = () => {
    const pos = window.scrollY + 180;
    let activeId = '#story';
    trackedSections.forEach((sec) => {
      if (sec.offsetTop <= pos) activeId = `#${sec.id}`;
    });
    let activeLink = navSectionLinks[0];
    navSectionLinks.forEach((link) => {
      const match = link.getAttribute('href') === activeId;
      link.classList.toggle('is-active', match);
      if (match) activeLink = link;
    });
    moveIndicatorTo(activeLink);
  };

  if (isFinePointer && !reducedMotion) {
    navSectionLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => moveIndicatorTo(link));
      link.addEventListener('mouseleave', () => {
        moveIndicatorTo(document.querySelector('.nav-links a.is-active') || navSectionLinks[0]);
      });
    });
  }

  // Mobile Menu Toggle
  const setMenuOpen = (open) => {
    navLinks.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };
  hamburger.addEventListener('click', () => setMenuOpen(!navLinks.classList.contains('open')));
  navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenuOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) setMenuOpen(false);
  });

  // 1. Frame-by-Frame Scroll-Scrubbing Video Canvas (90 WebP frames)
  const scrubSection = document.getElementById('story');
  const scrubSticky = document.querySelector('.scrub-sticky');
  const scrubCanvas = document.getElementById('scrubCanvas');
  const scrubProgressFill = document.getElementById('scrubProgressFill');
  const beatCounter = document.getElementById('beatCounter');
  const beats = document.querySelectorAll('.scrub-beat');
  const frameCount = 90;
  const frames = new Array(frameCount);
  let lastDrawnFrame = -1;

  const drawCoverFrame = (img) => {
    if (!scrubCanvas || !img || !img.complete || !img.naturalWidth) return;
    const ctx = scrubCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = scrubCanvas.clientWidth;
    const ch = scrubCanvas.clientHeight;
    if (!cw || !ch) return;
    if (scrubCanvas.width !== cw * dpr || scrubCanvas.height !== ch * dpr) {
      scrubCanvas.width = cw * dpr;
      scrubCanvas.height = ch * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = cw / ch;
    let dw = cw, dh = ch, dx = 0, dy = 0;
    if (boxRatio > imgRatio) {
      dh = cw / imgRatio;
      dy = (ch - dh) / 2;
    } else {
      dw = ch * imgRatio;
      dx = (cw - dw) / 2;
    }
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = `assets/frames/frame-${String(i + 1).padStart(3, '0')}.webp?v=45`;
    if (i === 0) img.onload = () => drawCoverFrame(img);
    frames[i] = img;
  }

  // 2. WithHoney Word-by-Word Scroll-Lit Statement
  const statementEl = document.getElementById('wordLitStatement');
  let wordTokens = [];
  if (statementEl) {
    const goldWords = new Set(['performance-driven', 'creative', 'qualified', 'leads', 'scroll-stopping', 'instant', 'WhatsApp', 'automation.']);
    const rawWords = statementEl.textContent.trim().split(/\s+/);
    statementEl.innerHTML = rawWords
      .map((w) => `<span class="w-tok${goldWords.has(w.replace(/[,]/g, '')) ? ' is-gold' : ''}">${w}</span>`)
      .join(' ');
    wordTokens = Array.from(statementEl.querySelectorAll('.w-tok'));
  }

  // Controlled Sticky Runway Service Focus (Desktop + Mobile, 180ms step hold)
  const servicesSection = document.getElementById('services');
  const srvStickyWrap = document.querySelector('.srv-sticky-wrap');
  const srvWords = Array.from(document.querySelectorAll('.srv-word'));
  let srvCurrentIdx = 0;
  let srvTargetIdx = 0;
  let srvStepTimer = null;

  const stepServiceFocus = () => {
    if (srvCurrentIdx === srvTargetIdx) {
      srvStepTimer = null;
      return;
    }
    srvCurrentIdx += srvTargetIdx > srvCurrentIdx ? 1 : -1;
    srvWords.forEach((w, i) => w.classList.toggle('is-lit', i === srvCurrentIdx));
    srvStepTimer = setTimeout(stepServiceFocus, 180);
  };

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
    if (scrollProgress) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.style.transform = `scaleX(${docH > 0 ? Math.min(1, window.scrollY / docH) : 0})`;
    }
    updateScrollSpy();

    // Update Scrub Video Frame + Editorial Beats
    if (scrubSection && scrubSticky) {
      const rect = scrubSection.getBoundingClientRect();
      const scrollable = scrubSection.offsetHeight - scrubSticky.offsetHeight;
      const progress = scrollable > 0 ? Math.max(0, Math.min(1, -rect.top / scrollable)) : 0;
      const fIdx = Math.min(frameCount - 1, Math.floor(progress * (frameCount - 1)));

      if (fIdx !== lastDrawnFrame) {
        let imgToDraw = frames[fIdx];
        if (!imgToDraw || !imgToDraw.complete) {
          for (let k = fIdx; k >= 0; k--) {
            if (frames[k] && frames[k].complete && frames[k].naturalWidth) {
              imgToDraw = frames[k];
              break;
            }
          }
        }
        if (imgToDraw && imgToDraw.complete) {
          lastDrawnFrame = fIdx;
          drawCoverFrame(imgToDraw);
        }
      }
      if (scrubProgressFill) scrubProgressFill.style.transform = `scaleX(${progress})`;

      const activeBeat = progress < 0.34 ? 0 : progress < 0.7 ? 1 : 2;
      beats.forEach((b, idx) => b.classList.toggle('is-active', idx === activeBeat));
      if (beatCounter) beatCounter.textContent = `0${activeBeat + 1} / 03`;
    }

    // Update Word-by-Word Lighting
    if (statementEl && wordTokens.length) {
      const sr = statementEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.85 - sr.top) / (vh * 0.65)));
      const litCount = Math.floor(p * wordTokens.length);
      wordTokens.forEach((tok, i) => tok.classList.toggle('is-lit', i <= litCount));
    }

    // Update Controlled Sticky Services Scroll-Focus (0 -> 1 across 240vh runway)
    if (servicesSection && srvStickyWrap && srvWords.length) {
      const rect = servicesSection.getBoundingClientRect();
      const scrollable = servicesSection.offsetHeight - srvStickyWrap.offsetHeight;
      const progress = scrollable > 0 ? Math.max(0, Math.min(1, -rect.top / scrollable)) : 0;
      srvTargetIdx = Math.min(srvWords.length - 1, Math.round(progress * (srvWords.length - 1)));
      if (!srvStepTimer && srvCurrentIdx !== srvTargetIdx) {
        stepServiceFocus();
      }
    }

    // Update Scroll-Driven 1->10 Reels & 1->8 Creatives Stage
    updateScrollGallery('work', 'reelsStageTrack', 'reelCounter', true);
    updateScrollGallery('creativesStage', 'creativesStageTrack', 'creativeCounter', false);
  };

  // Scroll-Driven Horizontal Pop-Up + Timelapse Helper
  let activeAutoReelIdx = -1;
  const updateScrollGallery = (sectionId, trackId, counterId, isReels) => {
    const sec = document.getElementById(sectionId);
    const track = document.getElementById(trackId);
    const counter = document.getElementById(counterId);
    if (!sec || !track) return;

    const sticky = sec.querySelector('.scroll-gallery-sticky');
    const cards = Array.from(track.children);
    if (!sticky || !cards.length) return;

    const rect = sec.getBoundingClientRect();
    const scrollable = sec.offsetHeight - sticky.offsetHeight;
    const progress = scrollable > 0 ? Math.max(0, Math.min(1, -rect.top / scrollable)) : 0;

    const firstCard = cards[0];
    const gap = 24;
    const cardStep = firstCard.offsetWidth + gap;
    const totalSpan = cardStep * (cards.length - 1);
    // Reels glide Right -> Left; Creatives glide Left -> Right
    const offset = isReels ? progress * totalSpan : (1 - progress) * totalSpan;

    // Center the active card under 50vw padding-left
    track.style.transform = `translate3d(${-(offset + firstCard.offsetWidth * 0.5)}px, 0, 0)`;

    const activeIdx = Math.min(cards.length - 1, Math.round(progress * (cards.length - 1)));
    cards.forEach((c, idx) => c.classList.toggle('is-focused', idx === activeIdx));

    if (counter) {
      const cur = String(activeIdx + 1).padStart(2, '0');
      const tot = String(cards.length).padStart(2, '0');
      counter.textContent = `${cur} / ${tot}`;
    }

    if (isReels) {
      const inView = rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.3;
      if (!inView) {
        cards.forEach((c) => {
          const v = c.querySelector('video');
          if (v && !v.paused) v.pause();
        });
        activeAutoReelIdx = -1;
        return;
      }

      if (activeAutoReelIdx !== activeIdx) {
        activeAutoReelIdx = activeIdx;
        cards.forEach((c, idx) => {
          const v = c.querySelector('video');
          if (!v) return;
          if (idx === activeIdx) {
            v.muted = true;
            v.playbackRate = 1.85; // Fast timelapse preview
            v.play().catch(() => {});
          } else if (!v.paused) {
            v.pause();
          }
        });
      }
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    updateScrollSpy();
    if (frames[Math.max(0, lastDrawnFrame)]) drawCoverFrame(frames[Math.max(0, lastDrawnFrame)]);
  }, { passive: true });
  setTimeout(() => { updateScrollSpy(); onScroll(); }, 100);

  // 3. Reels Timelapse Progress Bar + Tap to Unmute/Play + Lightbox
  document.querySelectorAll('.reel-card').forEach((card) => {
    const vid = card.querySelector('video');
    const bar = card.querySelector('.reel-tl-bar span');
    if (!vid) return;

    vid.addEventListener('timeupdate', () => {
      if (bar && vid.duration) {
        bar.style.width = `${(vid.currentTime / vid.duration) * 100}%`;
      }
    });

    card.addEventListener('click', () => {
      if (vid.muted) {
        document.querySelectorAll('.reel-card').forEach((c) => c.classList.remove('is-sound-playing'));
        vid.muted = false;
        vid.playbackRate = 1.0;
        vid.play().catch(() => {});
        card.classList.add('is-sound-playing');
      } else if (vid.paused) {
        vid.play().catch(() => {});
        card.classList.add('is-sound-playing');
      } else {
        vid.pause();
        card.classList.remove('is-sound-playing');
      }
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  document.querySelectorAll('.p-card').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });
  const closeLb = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };
  lightboxClose.addEventListener('click', closeLb);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLb(); });

  // 4. Glassmorphism Contact Form -> Service Chips + WhatsApp Redirect
  const serviceChips = document.querySelectorAll('.s-chip');
  const leadServiceInput = document.getElementById('leadService');
  serviceChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      serviceChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      if (leadServiceInput) leadServiceInput.value = chip.dataset.val;
    });
  });

  const leadForm = document.getElementById('leadForm');
  const formNote = document.getElementById('formNote');
  if (leadForm) {
    leadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('leadName').value.trim();
      const phone = document.getElementById('leadPhone').value.trim();
      const email = document.getElementById('leadEmail').value.trim();
      const service = leadServiceInput ? leadServiceInput.value : '';
      const message = document.getElementById('leadMsg').value.trim();

      const text = [
        'Hi Team DigitalDaddy!',
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : null,
        `Service: ${service}`,
        message ? `Brief: ${message}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      if (formNote) formNote.textContent = 'Opening WhatsApp with your project brief...';
      window.open(`https://wa.me/919004340192?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    });
  }
});
