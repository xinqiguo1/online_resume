(() => {
  const measurementId = document.currentScript.dataset.measurementId;
  if (!/^G-[A-Z0-9]{8,}$/.test(measurementId || '')) return;

  const preferenceKey = 'xinqi-pond-analytics';
  const disabledKey = `ga-disable-${measurementId}`;
  const panel = document.querySelector('#pond-analytics');
  const settings = document.querySelector('#pond-analytics-settings');
  const allow = panel.querySelector('[data-analytics-allow]');
  const decline = panel.querySelector('[data-analytics-decline]');
  const about = document.querySelector('#island-about');
  const scene = document.querySelector('#island-scene');
  const events = { work: 'open_work', pavilion: 'open_side_projects', stage: 'open_hobby' };

  const copy = {
    en: {
      settings: 'Analytics settings',
      title: 'Help improve Taoyuan',
      summary: 'Allow Google Analytics to count visits, referring sites, and scenes you open?',
      details: 'About analytics',
      privacy: 'If you allow analytics, Google uses cookies to measure visits, device and approximate location, referring domains, and scene opens. You can withdraw at any time in Analytics settings.',
      google: 'How Google uses this data',
      allow: 'Allow analytics',
      decline: 'Decline',
    },
    zh: {
      settings: '访问统计设置',
      title: '帮助改进桃花源',
      summary: '是否允许 Google Analytics 统计访问次数、来源网站和打开的场景？',
      details: '关于访问统计',
      privacy: '如果同意，Google 会使用 Cookie 统计访问情况、设备和大致地区、来源域名以及场景打开次数。你可以随时在访问统计设置里取消同意。',
      google: 'Google 如何使用这些数据',
      allow: '允许统计',
      decline: '拒绝',
    },
  };

  let preference;
  let tagStarted = false;
  try { preference = localStorage.getItem(preferenceKey); } catch {}

  function labelControls() {
    const text = copy[window.islandI18n?.lang] || copy.en;
    settings.textContent = text.settings;
    for (const element of panel.querySelectorAll('[data-analytics-label]')) {
      element.textContent = text[element.dataset.analyticsLabel];
    }
  }

  function gtag() {
    (window.dataLayer ||= []).push(arguments);
  }

  function startAnalytics() {
    window[disabledKey] = false;
    if (tagStarted) return;
    tagStarted = true;

    let referrer = '';
    if (document.referrer) {
      const url = new URL(document.referrer);
      if (url.protocol === 'https:' || url.protocol === 'http:') referrer = url.origin;
    }
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    const page = { page_location: `${location.origin}/`, page_referrer: referrer };
    const config = {
      ...page,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
      cookie_flags: 'SameSite=Lax;Secure',
    };
    // Seed the tag's defaults before initialization so it skips its implicit page view.
    gtag('set', config);
    gtag('js', new Date());
    gtag('config', measurementId, config);
    gtag('event', 'page_view', page);

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(tag);
  }

  function choose(next) {
    preference = next;
    try { localStorage.setItem(preferenceKey, next); } catch {}
    if (next === 'allow') {
      startAnalytics();
    } else {
      window[disabledKey] = true;
      if (tagStarted) {
        for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
          document.cookie = `${name}=; Max-Age=0; Path=/; Secure`;
        }
      }
    }
    panel.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    settings.focus({ preventScroll: true });
  }

  // The dialog opens after its room is ready, regardless of the control used.
  const openings = new MutationObserver(records => {
    if (preference !== 'allow') return;
    for (const { target, oldValue } of records) {
      if (oldValue !== null || !target.open) continue;
      const name = target === about ? 'open_about' : events[target.dataset.scene];
      if (name) gtag('event', name);
    }
  });
  const observerOptions = { attributes: true, attributeFilter: ['open'], attributeOldValue: true };
  openings.observe(about, observerOptions);
  openings.observe(scene, observerOptions);

  labelControls();
  window.islandI18n?.onChange(labelControls);
  settings.hidden = false;
  if (preference === 'allow') startAnalytics();
  if (preference !== 'allow' && preference !== 'decline') {
    panel.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
  }

  settings.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    settings.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) allow.focus({ preventScroll: true });
  });
  allow.addEventListener('click', () => choose('allow'));
  decline.addEventListener('click', () => choose('decline'));
})();
