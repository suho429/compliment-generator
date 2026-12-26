/**
 * 온기 (ONGI) — 상태 관리, 중복 방지 셔플(칭찬 100 + 농담 100), 반전 대사 지연 공개,
 * 파티클 인터랙션, 설정 서랍, 즐겨찾기, 단축키 제어
 * 모든 동적 DOM 생성은 innerHTML 대신 textContent와 안전한 DOM API를 사용하여 XSS를 방지합니다.
 */
(function (global) {
  'use strict';

  const Data = global.ComplimentApp.Data;
  const Jokes = global.ComplimentApp.Jokes || [];
  const CardRenderer = global.ComplimentApp.CardRenderer;

  const PUNCHLINE_DELAY_MS = 2200;

  const STORAGE_KEYS = {
    FAVORITES: 'ongi_favorites_v1',
    COLOR_SCHEME: 'ongi_color_scheme',
    PREFS: 'ongi_user_prefs_v1'
  };

  const SafeStorage = {
    get: function (key, fallback) {
      try {
        const raw = global.localStorage.getItem(key);
        return raw === null ? fallback : raw;
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        global.localStorage.setItem(key, value);
        return true;
      } catch (e) {
        return false;
      }
    },
    getJSON: function (key, fallback) {
      const raw = this.get(key, null);
      if (!raw) return fallback;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    setJSON: function (key, value) {
      try {
        return this.set(key, JSON.stringify(value));
      } catch (e) {
        return false;
      }
    }
  };

  function shuffleArray(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  const state = {
    mode: 'compliment', // 'compliment' | 'joke'
    target: 'self',
    mood: 'comfort',
    recipientName: '',
    cardTheme: 'warm-paper',
    colorScheme: 'light',
    currentItem: null,
    decks: {},
    jokeDeck: null,
    favorites: [],
    isDrawerOpen: false,
    isDownloading: false
  };

  const dom = {};
  let toastTimerId = null;
  let punchlineTimerId = null;
  let cardTransitionTimerId = null;
  let lastFocusedBeforeDrawer = null;

  function cacheDom() {
    dom.root = document.documentElement;
    dom.body = document.body;
    dom.ambientBg = document.querySelector('.ambient-bg');

    dom.settingsToggleBtn = document.getElementById('settings-toggle-btn');
    dom.themeToggleBtn = document.getElementById('theme-toggle-btn');
    dom.headerFavCount = document.getElementById('header-fav-count');

    dom.particleLayer = document.getElementById('particle-layer');
    dom.card = document.getElementById('compliment-card');
    dom.cardContextBadge = document.getElementById('card-context-badge');
    dom.cardDate = document.getElementById('card-date');
    dom.cardEmoji = document.getElementById('card-emoji');
    dom.cardGreeting = document.getElementById('card-greeting');
    dom.cardQuote = document.getElementById('card-quote');
    dom.cardCounter = document.getElementById('card-counter');

    // 농담 반전 대사 영역
    dom.punchlineStage = document.getElementById('punchline-stage');
    dom.punchlineWaitBtn = document.getElementById('punchline-wait-btn');
    dom.punchlineProgressBar = document.getElementById('punchline-progress-bar');
    dom.cardPunchline = document.getElementById('card-punchline');

    dom.generateBtn = document.getElementById('generate-btn');
    dom.jokeBtn = document.getElementById('joke-btn');
    dom.favoriteBtn = document.getElementById('favorite-btn');
    dom.favoriteBtnLabel = document.getElementById('favorite-btn-label');
    dom.copyBtn = document.getElementById('copy-btn');
    dom.downloadBtn = document.getElementById('download-btn');

    dom.drawerBackdrop = document.getElementById('drawer-backdrop');
    dom.settingsDrawer = document.getElementById('settings-drawer');
    dom.settingsCloseBtn = document.getElementById('settings-close-btn');
    dom.settingsDoneBtn = document.getElementById('settings-done-btn');

    dom.targetFilter = document.getElementById('target-filter');
    dom.moodFilter = document.getElementById('mood-filter');
    dom.nameInput = document.getElementById('recipient-name-input');
    dom.clearNameBtn = document.getElementById('clear-name-btn');
    dom.cardThemePicker = document.getElementById('card-theme-picker');

    dom.favoritesCountText = document.getElementById('favorites-count-text');
    dom.clearFavoritesBtn = document.getElementById('clear-favorites-btn');
    dom.favoritesEmpty = document.getElementById('favorites-empty');
    dom.favoritesList = document.getElementById('favorites-list');
    dom.toastContainer = document.getElementById('toast-container');
  }

  /* ========================================================================
     1. 중복 방지 셔플 로직 (칭찬 & 농담)
     ======================================================================== */

  function getCategoryKey(target, mood) {
    return `${target}:${mood}`;
  }

  function getCategoryItems(target, mood) {
    return Data.COMPLIMENTS.filter(function (item) {
      return item.target === target && item.mood === mood;
    });
  }

  function drawFromDeck(deck, sourceItems) {
    if (deck.queue.length === 0) {
      const reshuffled = shuffleArray(sourceItems);
      if (reshuffled.length > 1 && reshuffled[0].id === deck.lastId) {
        const first = reshuffled[0];
        reshuffled[0] = reshuffled[reshuffled.length - 1];
        reshuffled[reshuffled.length - 1] = first;
      }
      deck.queue = reshuffled;
      deck.seenCount = 0;
    }

    const nextItem = deck.queue.shift();
    deck.seenCount += 1;
    deck.lastId = nextItem.id;
    return nextItem;
  }

  function drawNextCompliment(target, mood) {
    const key = getCategoryKey(target, mood);
    const items = getCategoryItems(target, mood);
    if (items.length === 0) return null;

    if (!state.decks[key]) {
      state.decks[key] = {
        queue: shuffleArray(items),
        total: items.length,
        seenCount: 0,
        lastId: null
      };
    }

    const deck = state.decks[key];
    return {
      item: drawFromDeck(deck, items),
      seenCount: deck.seenCount,
      total: deck.total
    };
  }

  function drawNextJoke() {
    if (Jokes.length === 0) return null;

    if (!state.jokeDeck) {
      state.jokeDeck = {
        queue: shuffleArray(Jokes),
        total: Jokes.length,
        seenCount: 0,
        lastId: null
      };
    }

    return {
      item: drawFromDeck(state.jokeDeck, Jokes),
      seenCount: state.jokeDeck.seenCount,
      total: state.jokeDeck.total
    };
  }

  /* ========================================================================
     2. 반전 대사 지연 공개 타이머 & 파티클 인터랙션
     ======================================================================== */

  function prefersReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function cancelPunchlineTimer() {
    if (punchlineTimerId) {
      window.clearTimeout(punchlineTimerId);
      punchlineTimerId = null;
    }
  }

  function resetPunchlineUI() {
    cancelPunchlineTimer();
    dom.punchlineStage.hidden = true;
    dom.punchlineWaitBtn.hidden = true;
    dom.punchlineProgressBar.classList.remove('is-running');
    dom.cardPunchline.hidden = true;
    dom.cardPunchline.classList.remove('is-revealed');
    dom.cardPunchline.textContent = '';
  }

  function revealPunchlineNow(punchlineText) {
    cancelPunchlineTimer();
    dom.punchlineWaitBtn.hidden = true;
    dom.punchlineProgressBar.classList.remove('is-running');

    dom.cardPunchline.textContent = punchlineText;
    dom.cardPunchline.hidden = false;
    dom.cardPunchline.classList.remove('is-revealed');
    void dom.cardPunchline.offsetWidth;
    dom.cardPunchline.classList.add('is-revealed');

    spawnSparkleBurst('😂');
  }

  function schedulePunchlineReveal(punchlineText) {
    cancelPunchlineTimer();
    dom.punchlineStage.hidden = false;
    dom.cardPunchline.hidden = true;
    dom.cardPunchline.classList.remove('is-revealed');

    // 모션 감소 환경에서는 대기 없이 즉시 표시
    if (prefersReducedMotion()) {
      revealPunchlineNow(punchlineText);
      return;
    }

    dom.punchlineWaitBtn.hidden = false;
    dom.punchlineProgressBar.classList.remove('is-running');
    void dom.punchlineProgressBar.offsetWidth;
    dom.punchlineProgressBar.classList.add('is-running');

    punchlineTimerId = window.setTimeout(function () {
      revealPunchlineNow(punchlineText);
    }, PUNCHLINE_DELAY_MS);
  }

  function spawnSparkleBurst(primaryEmoji) {
    if (prefersReducedMotion() || !dom.particleLayer) return;

    const moodParticles = {
      comfort: ['✨', '🧡', '🌷', primaryEmoji || '✨'],
      cheer: ['✨', '🌿', '🌟', primaryEmoji || '🍀'],
      humor: ['🎉', '🎈', '😄', primaryEmoji || '✨']
    };

    const pool = state.mode === 'joke'
      ? ['😄', '🎉', '✨', primaryEmoji || '🎈']
      : (moodParticles[state.mood] || ['✨', '🌟', '💛']);
    const count = 8;

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('span');
      el.className = 'particle';
      el.textContent = pool[i % pool.length];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const distance = 85 + Math.random() * 85;
      const tx = Math.round(Math.cos(angle) * distance);
      const ty = Math.round(Math.sin(angle) * distance - 24);
      const rot = Math.round((Math.random() - 0.5) * 90);

      el.style.setProperty('--tx', `${tx}px`);
      el.style.setProperty('--ty', `${ty}px`);
      el.style.setProperty('--rot', `${rot}deg`);

      dom.particleLayer.appendChild(el);

      window.setTimeout(function () {
        if (el.parentNode === dom.particleLayer) {
          dom.particleLayer.removeChild(el);
        }
      }, 900);
    }
  }

  function triggerCardEffects(emoji) {
    if (prefersReducedMotion()) return;

    dom.card.classList.remove('is-shimmering', 'is-popping');
    void dom.card.offsetWidth;
    dom.card.classList.add('is-shimmering', 'is-popping');

    spawnSparkleBurst(emoji);
  }

  /* ========================================================================
     3. 설정 슬라이드오버 서랍 제어
     ======================================================================== */

  function openSettingsDrawer() {
    if (state.isDrawerOpen) return;
    state.isDrawerOpen = true;
    lastFocusedBeforeDrawer = document.activeElement;

    dom.drawerBackdrop.hidden = false;
    window.requestAnimationFrame(function () {
      dom.drawerBackdrop.classList.add('is-open');
      dom.settingsDrawer.classList.add('is-open');
    });

    dom.settingsDrawer.setAttribute('aria-hidden', 'false');
    dom.settingsToggleBtn.setAttribute('aria-expanded', 'true');
    dom.body.classList.add('drawer-open');

    window.setTimeout(function () {
      dom.settingsCloseBtn.focus();
    }, 120);
  }

  function closeSettingsDrawer() {
    if (!state.isDrawerOpen) return;
    state.isDrawerOpen = false;

    dom.drawerBackdrop.classList.remove('is-open');
    dom.settingsDrawer.classList.remove('is-open');
    dom.settingsDrawer.setAttribute('aria-hidden', 'true');
    dom.settingsToggleBtn.setAttribute('aria-expanded', 'false');
    dom.body.classList.remove('drawer-open');

    window.setTimeout(function () {
      if (!state.isDrawerOpen) {
        dom.drawerBackdrop.hidden = true;
      }
    }, 280);

    if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === 'function') {
      lastFocusedBeforeDrawer.focus();
    }
  }

  /* ========================================================================
     4. 현재 카드 포맷팅 및 UI 렌더링
     ======================================================================== */

  function getFormattedCurrentCard() {
    if (!state.currentItem) return null;

    if (state.mode === 'joke') {
      const greeting = Data.formatRecipientGreeting(state.recipientName, state.target);
      const setup = state.currentItem.setup;
      const punchline = state.currentItem.punchline || '';
      const fullTextParts = [];
      if (greeting) fullTextParts.push(greeting);
      fullTextParts.push(setup);
      if (punchline) fullTextParts.push(`→ ${punchline}`);

      return {
        mode: 'joke',
        contextLabel: '온 가족 농담',
        greeting: greeting,
        body: setup,
        punchline: punchline,
        emoji: state.currentItem.emoji || '😄',
        fullText: fullTextParts.join(' '),
        counterText: state.jokeDeck ? `${state.jokeDeck.seenCount} / ${state.jokeDeck.total}` : ''
      };
    }

    const targetObj = Data.getTargetById(state.currentItem.target);
    const moodObj = Data.getMoodById(state.currentItem.mood);
    const formatted = Data.formatCompliment(state.currentItem, state.recipientName);
    const deck = state.decks[getCategoryKey(state.target, state.mood)];

    return {
      mode: 'compliment',
      contextLabel: `${targetObj.label} · ${moodObj.label}`,
      greeting: formatted.greeting,
      body: formatted.body,
      punchline: '',
      emoji: formatted.emoji,
      fullText: formatted.fullText,
      counterText: deck ? `${deck.seenCount} / ${deck.total}` : ''
    };
  }

  function renderFilterControls() {
    dom.targetFilter.textContent = '';
    Data.TARGETS.forEach(function (target) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.dataset.targetId = target.id;
      btn.setAttribute('aria-pressed', String(state.target === target.id));

      const emojiSpan = document.createElement('span');
      emojiSpan.className = 'chip-emoji';
      emojiSpan.setAttribute('aria-hidden', 'true');
      emojiSpan.textContent = target.emoji;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = target.label;

      btn.appendChild(emojiSpan);
      btn.appendChild(labelSpan);
      dom.targetFilter.appendChild(btn);
    });

    dom.moodFilter.textContent = '';
    Data.MOODS.forEach(function (mood) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.dataset.moodId = mood.id;
      btn.setAttribute('aria-pressed', String(state.mood === mood.id));

      const emojiSpan = document.createElement('span');
      emojiSpan.className = 'chip-emoji';
      emojiSpan.setAttribute('aria-hidden', 'true');
      emojiSpan.textContent = mood.emoji;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = mood.label;

      btn.appendChild(emojiSpan);
      btn.appendChild(labelSpan);
      dom.moodFilter.appendChild(btn);
    });

    dom.cardThemePicker.textContent = '';
    Data.CARD_THEMES.forEach(function (theme) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-option';
      btn.dataset.cardThemeId = theme.id;
      btn.setAttribute('aria-pressed', String(state.cardTheme === theme.id));

      const swatch = document.createElement('span');
      swatch.className = 'theme-swatch';
      swatch.setAttribute('aria-hidden', 'true');
      swatch.style.background = theme.swatch;
      swatch.textContent = theme.emoji;

      const name = document.createElement('span');
      name.className = 'theme-name';
      name.textContent = theme.label;

      btn.appendChild(swatch);
      btn.appendChild(name);
      dom.cardThemePicker.appendChild(btn);
    });
  }

  function syncFilterPressedStates() {
    dom.targetFilter.querySelectorAll('[data-target-id]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.targetId === state.target));
    });

    dom.moodFilter.querySelectorAll('[data-mood-id]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.moodId === state.mood));
    });

    dom.cardThemePicker.querySelectorAll('[data-card-theme-id]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.cardThemeId === state.cardTheme));
    });
  }

  function getCurrentFavoriteSignature() {
    const cardData = getFormattedCurrentCard();
    if (!cardData || !state.currentItem) return '';
    return `${state.mode}::${state.currentItem.id}::${cardData.greeting}`;
  }

  function isCurrentFavorited() {
    const sig = getCurrentFavoriteSignature();
    return state.favorites.some(function (fav) {
      return fav.signature === sig;
    });
  }

  function updateFavoriteButtonUI() {
    const saved = isCurrentFavorited();
    dom.favoriteBtn.setAttribute('aria-pressed', String(saved));
    dom.favoriteBtn.setAttribute(
      'aria-label',
      saved ? '보관함에서 제거' : '현재 카드 보관함에 저장'
    );
    dom.favoriteBtnLabel.textContent = saved ? '저장됨' : '저장';
  }

  /**
   * @param {boolean} animate - 카드 전환 애니메이션 실행 여부
   * @param {boolean} isNewContent - 새 문구/농담일 때만 반전 대사 타이머 재시작
   */
  function renderPostcard(animate, isNewContent) {
    const cardData = getFormattedCurrentCard();
    if (!cardData) return;

    if (cardTransitionTimerId) {
      window.clearTimeout(cardTransitionTimerId);
      cardTransitionTimerId = null;
    }

    dom.root.setAttribute('data-mood', state.mode === 'joke' ? 'humor' : state.mood);
    dom.card.setAttribute('data-card-theme', state.cardTheme);

    const applyContent = function () {
      dom.cardContextBadge.textContent = cardData.contextLabel;
      dom.cardDate.textContent = CardRenderer.formatDateString(new Date());
      dom.cardEmoji.textContent = cardData.emoji;

      if (cardData.greeting) {
        dom.cardGreeting.textContent = cardData.greeting;
        dom.cardGreeting.hidden = false;
      } else {
        dom.cardGreeting.textContent = '';
        dom.cardGreeting.hidden = true;
      }

      dom.cardQuote.textContent = cardData.body;
      dom.cardCounter.textContent = cardData.counterText;

      if (isNewContent) {
        if (cardData.punchline) {
          schedulePunchlineReveal(cardData.punchline);
        } else {
          resetPunchlineUI();
        }
      }

      updateFavoriteButtonUI();
    };

    if (!animate) {
      applyContent();
      return;
    }

    if (isNewContent) {
      cancelPunchlineTimer();
    }

    dom.card.classList.add('is-transitioning');
    cardTransitionTimerId = window.setTimeout(function () {
      applyContent();
      dom.card.classList.remove('is-transitioning');
      triggerCardEffects(cardData.emoji);
    }, 150);
  }

  function renderFavorites() {
    const count = state.favorites.length;
    dom.headerFavCount.textContent = String(count);
    dom.favoritesCountText.textContent = `${count}개`;
    dom.clearFavoritesBtn.hidden = count === 0;
    dom.favoritesEmpty.hidden = count > 0;

    dom.favoritesList.textContent = '';

    state.favorites.forEach(function (fav) {
      const li = document.createElement('li');
      li.className = 'fav-card';

      const top = document.createElement('div');
      top.className = 'fav-card-top';

      const tag = document.createElement('span');
      tag.className = 'fav-meta-tag';
      if (fav.mode === 'joke') {
        tag.textContent = `${fav.emoji || '😄'} 온 가족 농담`;
      } else {
        const targetObj = Data.getTargetById(fav.target);
        const moodObj = Data.getMoodById(fav.mood);
        tag.textContent = `${fav.emoji || '✨'} ${targetObj.label} · ${moodObj.label}`;
      }

      const dateEl = document.createElement('span');
      dateEl.className = 'fav-date';
      dateEl.textContent = fav.savedDate || '';

      top.appendChild(tag);
      top.appendChild(dateEl);

      const bodyWrap = document.createElement('div');
      if (fav.greeting) {
        const greetEl = document.createElement('p');
        greetEl.className = 'fav-greeting';
        greetEl.textContent = fav.greeting;
        bodyWrap.appendChild(greetEl);
      }

      const quoteEl = document.createElement('p');
      quoteEl.className = 'fav-quote';
      quoteEl.textContent = fav.body;
      bodyWrap.appendChild(quoteEl);

      if (fav.punchline) {
        const punchEl = document.createElement('p');
        punchEl.className = 'fav-punchline';
        punchEl.textContent = `→ ${fav.punchline}`;
        bodyWrap.appendChild(punchEl);
      }

      const actions = document.createElement('div');
      actions.className = 'fav-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'fav-action-btn';
      copyBtn.dataset.action = 'copy-fav';
      copyBtn.dataset.favId = fav.uid;
      copyBtn.textContent = '복사';

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'fav-action-btn is-delete';
      deleteBtn.dataset.action = 'delete-fav';
      deleteBtn.dataset.favId = fav.uid;
      deleteBtn.textContent = '삭제';

      actions.appendChild(copyBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(top);
      li.appendChild(bodyWrap);
      li.appendChild(actions);

      dom.favoritesList.appendChild(li);
    });
  }

  function showToast(message) {
    if (toastTimerId) {
      window.clearTimeout(toastTimerId);
    }

    dom.toastContainer.textContent = '';
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    window.requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });

    toastTimerId = window.setTimeout(function () {
      toast.classList.remove('is-visible');
      window.setTimeout(function () {
        if (toast.parentNode === dom.toastContainer) {
          dom.toastContainer.removeChild(toast);
        }
      }, 240);
    }, 2400);
  }

  /* ========================================================================
     5. 핵심 기능 (칭찬/농담 생성, 복사, PNG 저장, 즐겨찾기, 라이트/다크 테마)
     ======================================================================== */

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        // file:// 또는 권한 제한 시 폴백
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch (e) {
      return false;
    }
  }

  function handleGenerateCompliment(animate) {
    state.mode = 'compliment';
    const result = drawNextCompliment(state.target, state.mood);
    if (!result) return;
    state.currentItem = result.item;
    renderPostcard(animate, true);
  }

  function handleGenerateJoke(animate) {
    state.mode = 'joke';
    const result = drawNextJoke();
    if (!result) return;
    state.currentItem = result.item;
    renderPostcard(animate, true);
  }

  async function handleCopyCurrent() {
    const cardData = getFormattedCurrentCard();
    if (!cardData) return;
    const ok = await copyTextToClipboard(cardData.fullText);
    const label = state.mode === 'joke' ? '농담을' : '칭찬 문구를';
    showToast(ok ? `${label} 클립보드에 복사했어요.` : '복사에 실패했어요. 직접 선택해 복사해 주세요.');
  }

  async function handleDownloadPng() {
    const cardData = getFormattedCurrentCard();
    if (!cardData || state.isDownloading) return;

    state.isDownloading = true;
    dom.downloadBtn.disabled = true;

    try {
      const moodObj = Data.getMoodById(state.mode === 'joke' ? 'humor' : state.mood);
      const cardThemeObj = Data.getCardThemeById(state.cardTheme);

      await CardRenderer.downloadPostcardPng({
        greeting: cardData.greeting,
        body: cardData.body,
        punchline: cardData.punchline,
        emoji: cardData.emoji,
        contextLabel: cardData.contextLabel,
        cardTheme: cardThemeObj,
        mood: moodObj
      });

      showToast('고해상도 카드 이미지(PNG)를 저장했어요.');
    } catch (err) {
      showToast('이미지 저장 중 오류가 발생했어요. 다시 시도해 주세요.');
    } finally {
      state.isDownloading = false;
      dom.downloadBtn.disabled = false;
    }
  }

  function persistFavorites() {
    const ok = SafeStorage.setJSON(STORAGE_KEYS.FAVORITES, state.favorites);
    if (!ok) {
      showToast('브라우저 저장 공간이 제한되어 새로고침 시 보관함이 유지되지 않을 수 있어요.');
    }
  }

  function persistPrefs() {
    SafeStorage.setJSON(STORAGE_KEYS.PREFS, {
      target: state.target,
      mood: state.mood,
      cardTheme: state.cardTheme
    });
  }

  function handleToggleFavorite() {
    const cardData = getFormattedCurrentCard();
    if (!cardData || !state.currentItem) return;

    const sig = getCurrentFavoriteSignature();
    const existingIndex = state.favorites.findIndex(function (fav) {
      return fav.signature === sig;
    });

    if (existingIndex >= 0) {
      state.favorites.splice(existingIndex, 1);
      persistFavorites();
      updateFavoriteButtonUI();
      renderFavorites();
      showToast('보관함에서 항목을 제거했어요.');
      return;
    }

    const newFav = {
      uid: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      signature: sig,
      mode: state.mode,
      baseId: state.currentItem.id,
      target: state.mode === 'compliment' ? state.currentItem.target : 'family',
      mood: state.mode === 'compliment' ? state.currentItem.mood : 'humor',
      emoji: cardData.emoji,
      greeting: cardData.greeting,
      body: cardData.body,
      punchline: cardData.punchline,
      fullText: cardData.fullText,
      savedDate: CardRenderer.formatDateString(new Date())
    };

    state.favorites.unshift(newFav);
    persistFavorites();
    updateFavoriteButtonUI();
    renderFavorites();
    spawnSparkleBurst('💖');
    showToast(state.mode === 'joke' ? '농담을 보관함에 저장했어요.' : '칭찬을 보관함에 저장했어요.');
  }

  function applyColorScheme(scheme, saveToStorage) {
    state.colorScheme = scheme === 'dark' ? 'dark' : 'light';
    dom.root.setAttribute('data-theme', state.colorScheme);
    dom.themeToggleBtn.setAttribute('aria-pressed', String(state.colorScheme === 'dark'));
    dom.themeToggleBtn.setAttribute(
      'aria-label',
      state.colorScheme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'
    );

    if (saveToStorage) {
      SafeStorage.set(STORAGE_KEYS.COLOR_SCHEME, state.colorScheme);
    }
  }

  /* ========================================================================
     6. 이벤트 바인딩
     ======================================================================== */

  function bindEvents() {
    // 설정 서랍 열기 / 닫기
    dom.settingsToggleBtn.addEventListener('click', function () {
      if (state.isDrawerOpen) {
        closeSettingsDrawer();
      } else {
        openSettingsDrawer();
      }
    });

    dom.settingsCloseBtn.addEventListener('click', closeSettingsDrawer);
    dom.settingsDoneBtn.addEventListener('click', closeSettingsDrawer);
    dom.drawerBackdrop.addEventListener('click', closeSettingsDrawer);

    // 반전 대사 대기 버튼 클릭 시 즉시 공개
    dom.punchlineWaitBtn.addEventListener('click', function () {
      if (state.mode === 'joke' && state.currentItem && state.currentItem.punchline) {
        revealPunchlineNow(state.currentItem.punchline);
      }
    });

    // 라이트/다크 모드 전환
    dom.themeToggleBtn.addEventListener('click', function () {
      const next = state.colorScheme === 'dark' ? 'light' : 'dark';
      applyColorScheme(next, true);
    });

    if (global.matchMedia) {
      const mediaQuery = global.matchMedia('(prefers-color-scheme: dark)');
      const onSystemThemeChange = function (e) {
        if (!SafeStorage.get(STORAGE_KEYS.COLOR_SCHEME, null)) {
          applyColorScheme(e.matches ? 'dark' : 'light', false);
        }
      };
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', onSystemThemeChange);
      }
    }

    // 대상 필터 선택 (선택 시 칭찬 모드로 전환해 바로 반영)
    dom.targetFilter.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-target-id]');
      if (!btn) return;
      const nextTarget = btn.dataset.targetId;
      if (nextTarget === state.target && state.mode === 'compliment') return;

      state.target = nextTarget;
      syncFilterPressedStates();
      persistPrefs();
      handleGenerateCompliment(true);
    });

    // 분위기 필터 선택
    dom.moodFilter.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-mood-id]');
      if (!btn) return;
      const nextMood = btn.dataset.moodId;
      if (nextMood === state.mood && state.mode === 'compliment') return;

      state.mood = nextMood;
      syncFilterPressedStates();
      persistPrefs();
      handleGenerateCompliment(true);
    });

    // 카드 배경 테마 선택
    dom.cardThemePicker.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-card-theme-id]');
      if (!btn) return;
      const nextCardTheme = btn.dataset.cardThemeId;
      if (nextCardTheme === state.cardTheme) return;

      state.cardTheme = nextCardTheme;
      syncFilterPressedStates();
      persistPrefs();
      renderPostcard(false, false);
    });

    // 이름 입력 실시간 반영
    dom.nameInput.addEventListener('input', function (e) {
      state.recipientName = e.target.value;
      dom.clearNameBtn.hidden = state.recipientName.length === 0;
      renderPostcard(false, false);
    });

    dom.clearNameBtn.addEventListener('click', function () {
      state.recipientName = '';
      dom.nameInput.value = '';
      dom.clearNameBtn.hidden = true;
      renderPostcard(false, false);
      dom.nameInput.focus();
    });

    // 주요 액션 버튼 (새 칭찬 받기 / 재미있는 농담)
    dom.generateBtn.addEventListener('click', function () {
      handleGenerateCompliment(true);
    });

    dom.jokeBtn.addEventListener('click', function () {
      handleGenerateJoke(true);
    });

    dom.favoriteBtn.addEventListener('click', handleToggleFavorite);
    dom.copyBtn.addEventListener('click', handleCopyCurrent);
    dom.downloadBtn.addEventListener('click', handleDownloadPng);

    // 즐겨찾기 목록 이벤트 위임
    dom.favoritesList.addEventListener('click', async function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;

      const action = btn.dataset.action;
      const favId = btn.dataset.favId;
      const targetFav = state.favorites.find(function (f) { return f.uid === favId; });
      if (!targetFav) return;

      if (action === 'copy-fav') {
        const ok = await copyTextToClipboard(targetFav.fullText);
        showToast(ok ? '보관함의 문구를 복사했어요.' : '복사에 실패했어요.');
      } else if (action === 'delete-fav') {
        state.favorites = state.favorites.filter(function (f) { return f.uid !== favId; });
        persistFavorites();
        updateFavoriteButtonUI();
        renderFavorites();
        showToast('보관함에서 삭제했어요.');
      }
    });

    dom.clearFavoritesBtn.addEventListener('click', function () {
      if (state.favorites.length === 0) return;
      state.favorites = [];
      persistFavorites();
      updateFavoriteButtonUI();
      renderFavorites();
      showToast('보관함을 모두 비웠어요.');
    });

    // 키보드 단축키: Esc(설정 닫기) & Space(현재 모드에 맞춰 새 칭찬 또는 새 농담 생성)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.isDrawerOpen) {
        e.preventDefault();
        closeSettingsDrawer();
        return;
      }

      if (state.isDrawerOpen) return;
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;

      const active = document.activeElement;
      if (active) {
        const tag = active.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          tag === 'BUTTON' ||
          tag === 'A' ||
          active.isContentEditable
        ) {
          return;
        }
      }

      e.preventDefault();
      if (state.mode === 'joke') {
        handleGenerateJoke(true);
      } else {
        handleGenerateCompliment(true);
      }
    });
  }

  /* ========================================================================
     7. 초기화
     ======================================================================== */

  function hydrateState() {
    const savedFavs = SafeStorage.getJSON(STORAGE_KEYS.FAVORITES, []);
    if (Array.isArray(savedFavs)) {
      state.favorites = savedFavs;
    }

    const savedPrefs = SafeStorage.getJSON(STORAGE_KEYS.PREFS, null);
    if (savedPrefs && typeof savedPrefs === 'object') {
      if (Data.TARGETS.some(function (t) { return t.id === savedPrefs.target; })) {
        state.target = savedPrefs.target;
      }
      if (Data.MOODS.some(function (m) { return m.id === savedPrefs.mood; })) {
        state.mood = savedPrefs.mood;
      }
      if (Data.CARD_THEMES.some(function (c) { return c.id === savedPrefs.cardTheme; })) {
        state.cardTheme = savedPrefs.cardTheme;
      }
    }

    const savedTheme = SafeStorage.get(STORAGE_KEYS.COLOR_SCHEME, null);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      applyColorScheme(savedTheme, false);
    } else {
      const prefersDark = global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches;
      applyColorScheme(prefersDark ? 'dark' : 'light', false);
    }
  }

  function bindAmbientPointerParallax() {
    if (!dom.ambientBg || prefersReducedMotion()) return;
    if (global.matchMedia && !global.matchMedia('(pointer: fine)').matches) return;

    let rafId = null;
    let pointerX = 0.5;
    let pointerY = 0.38;

    document.addEventListener('pointermove', function (e) {
      const vw = global.innerWidth || 1;
      const vh = global.innerHeight || 1;
      pointerX = e.clientX / vw;
      pointerY = e.clientY / vh;

      if (rafId) return;
      rafId = window.requestAnimationFrame(function () {
        dom.ambientBg.style.setProperty('--mx', `${(pointerX * 100).toFixed(1)}%`);
        dom.ambientBg.style.setProperty('--my', `${(pointerY * 100).toFixed(1)}%`);
        dom.ambientBg.style.setProperty('--px', `${((pointerX - 0.5) * -28).toFixed(1)}px`);
        dom.ambientBg.style.setProperty('--py', `${((pointerY - 0.5) * -22).toFixed(1)}px`);
        rafId = null;
      });
    }, { passive: true });
  }

  function init() {
    cacheDom();
    hydrateState();
    renderFilterControls();
    bindEvents();
    bindAmbientPointerParallax();
    handleGenerateCompliment(false);
    renderFavorites();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
