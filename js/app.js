/**
 * 온기 (ONGI) — 상태 관리, 중복 방지 셔플, 파티클 인터랙션, 설정 서랍, 즐겨찾기, 단축키 제어
 * 모든 동적 DOM 생성은 innerHTML 대신 textContent와 안전한 DOM API를 사용하여 XSS를 방지합니다.
 */
(function (global) {
  'use strict';

  const Data = global.ComplimentApp.Data;
  const CardRenderer = global.ComplimentApp.CardRenderer;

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
    target: 'self',
    mood: 'comfort',
    recipientName: '',
    cardTheme: 'warm-paper',
    colorScheme: 'light',
    currentItem: null,
    decks: {},
    favorites: [],
    isDrawerOpen: false,
    isDownloading: false
  };

  const dom = {};
  let toastTimerId = null;
  let lastFocusedBeforeDrawer = null;

  function cacheDom() {
    dom.root = document.documentElement;
    dom.body = document.body;

    dom.settingsToggleBtn = document.getElementById('settings-toggle-btn');
    dom.contextSummaryBtn = document.getElementById('context-summary-btn');
    dom.summaryText = document.getElementById('summary-text');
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

    dom.generateBtn = document.getElementById('generate-btn');
    dom.favoriteBtn = document.getElementById('favorite-btn');
    dom.favoriteBtnLabel = document.getElementById('favorite-btn-label');
    dom.copyBtn = document.getElementById('copy-btn');
    dom.downloadBtn = document.getElementById('download-btn');

    // 설정 서랍 요소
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
     1. 중복 방지 셔플 로직
     ======================================================================== */

  function getCategoryKey(target, mood) {
    return `${target}:${mood}`;
  }

  function getCategoryItems(target, mood) {
    return Data.COMPLIMENTS.filter(function (item) {
      return item.target === target && item.mood === mood;
    });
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

    if (deck.queue.length === 0) {
      const reshuffled = shuffleArray(items);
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

    return {
      item: nextItem,
      seenCount: deck.seenCount,
      total: deck.total
    };
  }

  /* ========================================================================
     2. 파티클 & 카드 마이크로 애니메이션
     ======================================================================== */

  function prefersReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function spawnSparkleBurst(primaryEmoji) {
    if (prefersReducedMotion() || !dom.particleLayer) return;

    const moodParticles = {
      comfort: ['✨', '🧡', '🌷', primaryEmoji || '✨'],
      cheer: ['✨', '🌿', '🌟', primaryEmoji || '🍀'],
      humor: ['🎉', '🎈', '✨', primaryEmoji || '🌟']
    };

    const pool = moodParticles[state.mood] || ['✨', '🌟', '💛'];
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
    // 리플로우 강제로 연속 클릭 시에도 애니메이션 재실행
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
     4. UI 렌더링 (요약 바, 필터, 카드, 즐겨찾기, 토스트)
     ======================================================================== */

  function renderContextSummary() {
    const targetObj = Data.getTargetById(state.target);
    const moodObj = Data.getMoodById(state.mood);
    const themeObj = Data.getCardThemeById(state.cardTheme);
    const cleanName = state.recipientName.trim();

    const parts = [
      `${targetObj.emoji} ${targetObj.label}`,
      `${moodObj.emoji} ${moodObj.label}`,
      `${themeObj.emoji} ${themeObj.label}`
    ];

    if (cleanName) {
      parts.push(`✍️ ${cleanName}`);
    }

    dom.summaryText.textContent = parts.join(' · ');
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

    renderContextSummary();
  }

  function getCurrentFavoriteSignature() {
    if (!state.currentItem) return '';
    const formatted = Data.formatCompliment(state.currentItem, state.recipientName);
    return `${state.currentItem.id}::${formatted.greeting}`;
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
      saved ? '즐겨찾기에서 제거' : '현재 칭찬 즐겨찾기'
    );
    dom.favoriteBtnLabel.textContent = saved ? '저장됨' : '저장';
  }

  function renderPostcard(animate) {
    if (!state.currentItem) return;

    const targetObj = Data.getTargetById(state.currentItem.target);
    const moodObj = Data.getMoodById(state.currentItem.mood);
    const formatted = Data.formatCompliment(state.currentItem, state.recipientName);
    const key = getCategoryKey(state.target, state.mood);
    const deck = state.decks[key];

    dom.root.setAttribute('data-mood', state.mood);
    dom.card.setAttribute('data-card-theme', state.cardTheme);
    renderContextSummary();

    const applyContent = function () {
      dom.cardContextBadge.textContent = `${targetObj.label} · ${moodObj.label}`;
      dom.cardDate.textContent = CardRenderer.formatDateString(new Date());
      dom.cardEmoji.textContent = formatted.emoji;

      if (formatted.greeting) {
        dom.cardGreeting.textContent = formatted.greeting;
        dom.cardGreeting.hidden = false;
      } else {
        dom.cardGreeting.textContent = '';
        dom.cardGreeting.hidden = true;
      }

      dom.cardQuote.textContent = formatted.body;

      if (deck) {
        dom.cardCounter.textContent = `${deck.seenCount} / ${deck.total}`;
      }

      updateFavoriteButtonUI();
    };

    if (!animate) {
      applyContent();
      return;
    }

    dom.card.classList.add('is-transitioning');
    window.setTimeout(function () {
      applyContent();
      dom.card.classList.remove('is-transitioning');
      triggerCardEffects(formatted.emoji);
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

      const targetObj = Data.getTargetById(fav.target);
      const moodObj = Data.getMoodById(fav.mood);

      const tag = document.createElement('span');
      tag.className = 'fav-meta-tag';
      tag.textContent = `${fav.emoji || '✨'} ${targetObj.label} · ${moodObj.label}`;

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
     5. 핵심 기능 (복사, PNG 저장, 즐겨찾기, 라이트/다크 테마)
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

  function handleGenerate(animate) {
    const result = drawNextCompliment(state.target, state.mood);
    if (!result) return;
    state.currentItem = result.item;
    renderPostcard(animate);
  }

  async function handleCopyCurrent() {
    if (!state.currentItem) return;
    const formatted = Data.formatCompliment(state.currentItem, state.recipientName);
    const ok = await copyTextToClipboard(formatted.fullText);
    showToast(ok ? '칭찬 문구를 클립보드에 복사했어요.' : '복사에 실패했어요. 직접 선택해 복사해 주세요.');
  }

  async function handleDownloadPng() {
    if (!state.currentItem || state.isDownloading) return;

    state.isDownloading = true;
    dom.downloadBtn.disabled = true;

    try {
      const targetObj = Data.getTargetById(state.currentItem.target);
      const moodObj = Data.getMoodById(state.currentItem.mood);
      const cardThemeObj = Data.getCardThemeById(state.cardTheme);
      const formatted = Data.formatCompliment(state.currentItem, state.recipientName);

      await CardRenderer.downloadPostcardPng({
        greeting: formatted.greeting,
        body: formatted.body,
        emoji: formatted.emoji,
        contextLabel: `${targetObj.label} · ${moodObj.label}`,
        cardTheme: cardThemeObj,
        mood: moodObj
      });

      showToast('고해상도 칭찬 카드(PNG)를 저장했어요.');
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
    if (!state.currentItem) return;

    const formatted = Data.formatCompliment(state.currentItem, state.recipientName);
    const sig = getCurrentFavoriteSignature();
    const existingIndex = state.favorites.findIndex(function (fav) {
      return fav.signature === sig;
    });

    if (existingIndex >= 0) {
      state.favorites.splice(existingIndex, 1);
      persistFavorites();
      updateFavoriteButtonUI();
      renderFavorites();
      showToast('보관함에서 칭찬을 제거했어요.');
      return;
    }

    const newFav = {
      uid: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      signature: sig,
      baseId: state.currentItem.id,
      target: state.currentItem.target,
      mood: state.currentItem.mood,
      emoji: formatted.emoji,
      greeting: formatted.greeting,
      body: formatted.body,
      fullText: formatted.fullText,
      savedDate: CardRenderer.formatDateString(new Date())
    };

    state.favorites.unshift(newFav);
    persistFavorites();
    updateFavoriteButtonUI();
    renderFavorites();
    spawnSparkleBurst('💖');
    showToast('칭찬을 보관함에 저장했어요.');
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

    dom.contextSummaryBtn.addEventListener('click', openSettingsDrawer);
    dom.settingsCloseBtn.addEventListener('click', closeSettingsDrawer);
    dom.settingsDoneBtn.addEventListener('click', closeSettingsDrawer);
    dom.drawerBackdrop.addEventListener('click', closeSettingsDrawer);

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

    // 대상 필터 선택
    dom.targetFilter.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-target-id]');
      if (!btn) return;
      const nextTarget = btn.dataset.targetId;
      if (nextTarget === state.target) return;

      state.target = nextTarget;
      syncFilterPressedStates();
      persistPrefs();
      handleGenerate(true);
    });

    // 분위기 필터 선택
    dom.moodFilter.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-mood-id]');
      if (!btn) return;
      const nextMood = btn.dataset.moodId;
      if (nextMood === state.mood) return;

      state.mood = nextMood;
      syncFilterPressedStates();
      persistPrefs();
      handleGenerate(true);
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
      renderPostcard(false);
    });

    // 이름 입력 실시간 반영
    dom.nameInput.addEventListener('input', function (e) {
      state.recipientName = e.target.value;
      dom.clearNameBtn.hidden = state.recipientName.length === 0;
      renderPostcard(false);
    });

    dom.clearNameBtn.addEventListener('click', function () {
      state.recipientName = '';
      dom.nameInput.value = '';
      dom.clearNameBtn.hidden = true;
      renderPostcard(false);
      dom.nameInput.focus();
    });

    // 주요 액션 버튼
    dom.generateBtn.addEventListener('click', function () {
      handleGenerate(true);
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
        showToast(ok ? '보관함의 칭찬 문구를 복사했어요.' : '복사에 실패했어요.');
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

    // 키보드 단축키: Esc(설정 닫기) & Space(새 칭찬 생성)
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
      handleGenerate(true);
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

  function init() {
    cacheDom();
    hydrateState();
    renderFilterControls();
    bindEvents();
    handleGenerate(false);
    renderFavorites();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
