(() => {
  const privacy = document.querySelector('#pond-privacy');
  const localizePrivacy = () => {
    privacy.textContent = window.islandI18n?.lang === 'zh' ? '隐私说明' : 'Privacy';
  };
  localizePrivacy();
  window.islandI18n?.onChange(localizePrivacy);

  const measurementId = document.currentScript.dataset.measurementId;
  if (!/^G-[A-Z0-9]{8,}$/.test(measurementId || '') || navigator.globalPrivacyControl) return;
  try {
    if (localStorage.getItem('xinqi-pond-analytics') === 'decline') return;
  } catch {}

  const about = document.querySelector('#island-about');
  const scene = document.querySelector('#island-scene');
  const events = { work: 'open_work', pavilion: 'open_side_projects', stage: 'open_hobby' };
  const cookielessRegions = [
    'AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR',
    'GR', 'HR', 'HU', 'IE', 'IS', 'IT', 'LI', 'LT', 'LU', 'LV', 'MT',
    'NL', 'NO', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK', 'CH', 'GB', 'CN',
  ];

  function gtag() {
    (window.dataLayer ||= []).push(arguments);
  }

  let referrer = '';
  if (document.referrer) {
    const url = new URL(document.referrer);
    if (url.protocol === 'https:' || url.protocol === 'http:') referrer = url.origin;
  }
  // The IP-based locale script sets this value before saved language preferences are applied.
  const fromChina = document.documentElement.dataset.defaultLang === 'zh';
  gtag('consent', 'default', {
    analytics_storage: fromChina ? 'denied' : 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    region: cookielessRegions,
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

  // The dialog opens after its room is ready, regardless of the control used.
  const openings = new MutationObserver(records => {
    for (const { target, oldValue } of records) {
      if (oldValue !== null || !target.open) continue;
      const name = target === about ? 'open_about' : events[target.dataset.scene];
      if (name) gtag('event', name);
    }
  });
  const observerOptions = { attributes: true, attributeFilter: ['open'], attributeOldValue: true };
  openings.observe(about, observerOptions);
  openings.observe(scene, observerOptions);
})();
