(() => {
  const STORAGE_KEY = 'xinqi-pond-lang';

  const COPY = {
    zh: {
      docTitle: '郭信琪 · 桃花源',
      metaDesc: '郭信琪，AI 应用工程师。桃花源交互式个人主页。',
      nav: {
        about: '关于我',
        work: '工作经历',
        pavilion: '个人项目',
        hobby: '兴趣爱好',
        langLabel: 'Switch to English',
      },
      home: {
        taglineHtml: 'AI 是工作，<br>但桃源才是生活。<span class="pond-cursor" aria-hidden="true"></span>',
        role: '郭信琪 · AI 应用工程师',
        introHtml: '曾在 <button type="button" class="pond-inline-link" data-work-case="education-agent" aria-haspopup="dialog" aria-controls="island-scene">教育</button>、<button type="button" class="pond-inline-link" data-work-case="creative-tools" aria-haspopup="dialog" aria-controls="island-scene">艺术</button> 与 <button type="button" class="pond-inline-link" data-work-case="commerce" aria-haspopup="dialog" aria-controls="island-scene">电商</button> 领域工作过。',
        contactHtml: '<a href="mailto:Xinqiguo101@gmail.com">email</a> / <a href="assets/resume.pdf">résumé</a>',
      },
      about: {
        editionLeft: '桃源夜刊',
        editionRight: '溪畔人物专版',
        title: 'About Me',
        name: '你好，我是郭信琪。',
        deck: 'AI 应用工程师 · 密歇根大学信息学硕士',
        storyHeading: '一路走来',
        storyBody: '我在美国读完了本科和硕士，毕业后先在一家电商公司工作了一年，也是在那里，我慢慢从数据工作一路转向了 AI。后来回国加入了一家创业公司，开始做教育方向的 Agent；再往后对这行越来越熟，又以 FDE 的角色接了一段数字艺术相关的项目。做了几个不太一样的行业，每次都懂得多一些。',
        sideHeading: '生活就是体验',
        sideBody: '不工作的时候，我打网球、台球、乒乓球，也下过象棋，喜欢看斯诺克。我越来越想去到自己的桃源，现在干脆把主页先搬进了这里。生活本身就是一场体验。',
        clippingKicker: '桃源来信',
        resume: '查看简历',
        email: '写邮件给我',
      },
      sceneLabels: {
        work: '造纸作坊',
        pavilion: '湖心亭',
        stage: '皮影戏台 · 点戏木牌',
      },
      work: {
        'education-agent': {
          label: '教育决策 Agent',
          meta: '苏州英格玛人工智能 · AI 应用工程师 · 2025.09–2026.08',
          title: '教育决策 Agent',
          subtitle: '让用户从一个模糊的问题，走到能理解、能执行的建议。',
          steps: ['需求澄清', '知识检索', '工具调用', '生成建议'],
          delivery: '负责决策辅助 Agent 核心研发，并参与企业 Agent 平台建设。',
          method: '推动 LangGraph 固定工作流向 Agent Harness 演进，将会话记忆、任务规划和工具执行接到多轮澄清过程中。根据用户路径和反馈迭代分步拆解与连续追问。',
          outcome: '打通需求澄清、知识检索、工具调用与建议生成。参与将模型、Agent、Skill 和企业知识纳入统一平台，贯通权限校验、审批、审计与成本追踪。',
          tags: ['Agent Harness', 'LangGraph', '会话记忆'],
        },
        'creative-tools': {
          label: '数字艺术资产管理 SaaS',
          meta: 'FDE · 商业项目 · 2026.09–2026.11',
          title: '数字艺术资产管理 SaaS',
          subtitle: '把海量视觉素材变成能用自然语言查找的资产，并做出四轨 AI 创作工作台。',
          steps: ['规划', '生成', '校验', '修复'],
          delivery: '将语义检索链路从 PoC 推进到生产，并独立研发四轨 AI 创作工作台。',
          method: '实现素材自动打标、自然语言语义搜图和相似风格聚类，平衡推理成本与检索延迟。工作台覆盖图片、PPT、视频与漫画，支持局部修复、编辑血缘和断点恢复。',
          outcome: '在创作工作台中集成规划、生成、校验、修复闭环，支持人工审阅。在简历记录的 HaloBench 20 项任务上，全约束通过率从 65% 提升到 80%，平均成本增加 7%。',
          tags: ['多模态检索', 'Agent 评测', '无限画布'],
        },
        commerce: {
          label: '医疗电商自动化',
          meta: 'Air A Med · AI 分析师 · 2024.07–2025.07',
          title: '医疗电商自动化',
          subtitle: '把广告竞价与产品知识检索接入北美医疗器械电商的实际工作流。',
          steps: ['产品文档', '知识检索', '组织回答', '选型与售后'],
          delivery: '构建动态竞价模块和基于产品资料的 RAG 检索链路。',
          method: '对接 Amazon Ads API，结合高意向搜索词转化和竞品词分布调整出价权重。基于说明书、适配指南和售后手册构建知识检索，并梳理客户咨询中的专业与合规边界。',
          outcome: '自动化投放用于减少低效流量消耗。知识链路用于售前选型和售后自排查，并支持北美客服场景的本土化回答。',
          tags: ['Amazon Ads API', 'RAG', '客服自动化'],
        },
      },
      pavilion: {
        filmNext: '切换观片器画面',
        items: {
          garmin: {
            pin: '大肥鱼喊你睡觉了',
            name: '大肥鱼喊你睡觉了',
            kicker: 'Garmin 手表应用 · 智能催睡',
            summary: '给佳明手表做的一款主动催睡应用。结合佳明睡眠教练每天的时长建议，与平时习惯的入睡、起床作息，它会自动推算今晚真正该上床的时刻——到点，表盘上的大肥鱼就出来喊你睡觉，越晚催得越认真。',
            caption: '演示里的配音由 Mac 播放。',
          },
          'agent-hub': {
            pin: 'Agent Hub',
            name: 'Agent Hub',
            kicker: 'AI 资讯与一手信源聚合',
            summary: 'AI 与 Agent 的重要更新散落在各家博客、发布页和技术社区里。Agent Hub 把这些一手信源收拢到同一处，按时间线和主题理清脉络，不用到处翻找，打开就能一眼看清最新进展。',
            caption: '查看 Agent Hub 网站',
            artifact: '项目计划开源。',
          },
          film: {
            pin: '《桃花源》短片',
            name: '《桃花源》',
            kicker: '个人短片 · 纯 GIF 剪辑合成',
            summary: '一部纯由 GIF 逐段剪辑合成的短片，全程没有使用任何 AI 视频生成。故事里，大肥鱼坐着木盆漂进桃花源，吃了一顿饭，临走顺手把整座山装进了包袱——眼前这个网站的湖水与山村，也正是从这段故事里长出来的。',
          },
        },
      },
      stage: {
        tennis: {
          plaque: '网球',
          name: '网球',
          line: '在佛罗里达开始打网球，两年多了，依然没到 3.0。',
        },
        chess: {
          plaque: '象棋',
          name: '象棋',
          line: '天天象棋业 6-1 的水平，不过很久没下了。',
        },
        snooker: {
          plaque: '斯诺克',
          name: '斯诺克',
          line: '非常钟爱斯诺克，但实在太难了，平时只能打打中八。',
        },
        pingpong: {
          plaque: '乒乓球',
          name: '乒乓球',
          line: '一直以来都会打一点，但只会反手，不会正手。',
          backhand: '反手',
          forehand: '正手',
        },
      },
    },
    en: {
      docTitle: 'Xinqi Guo · Taoyuan',
      metaDesc: 'Xinqi Guo, AI Application Engineer. An interactive Peach Blossom Spring portfolio.',
      nav: {
        about: 'About Me',
        work: 'Work',
        pavilion: 'Side Projects',
        hobby: 'Hobby',
        langLabel: '切换到中文',
      },
      home: {
        taglineHtml: 'AI is my work,<br>but Taoyuan is life.<span class="pond-cursor" aria-hidden="true"></span>',
        role: 'Xinqi Guo · AI Application Engineer',
        introHtml: 'Previously worked across <button type="button" class="pond-inline-link" data-work-case="education-agent" aria-haspopup="dialog" aria-controls="island-scene">Education</button>, <button type="button" class="pond-inline-link" data-work-case="creative-tools" aria-haspopup="dialog" aria-controls="island-scene">Art</button>, and <button type="button" class="pond-inline-link" data-work-case="commerce" aria-haspopup="dialog" aria-controls="island-scene">E-commerce</button>.',
        contactHtml: '<a href="mailto:Xinqiguo101@gmail.com">email</a> / <a href="assets/resume.pdf">résumé</a>',
      },
      about: {
        editionLeft: 'TAOYUAN EVENING',
        editionRight: 'CREEKSIDE PROFILE',
        title: 'About Me',
        name: "Hi, I'm Xinqi Guo.",
        deck: 'AI Application Engineer · M.S. in Information, University of Michigan',
        storyHeading: 'The Path So Far',
        storyBody: "I completed my undergrad and master's in the US, then spent a year at an e-commerce company where my work gradually shifted from data into AI. After moving back, I joined a startup to build an education Agent; as I grew more familiar with the field, I took on an FDE role for a digital art project. Working across a few different industries has taught me a little more each time.",
        sideHeading: 'Life Is Enjoyment',
        sideBody: 'Outside of work, I play tennis, pool, and table tennis, used to play Chinese chess, and love watching snooker. I keep wanting to reach my own Peach Blossom Spring—so for now, I moved my homepage here first. Life itself is an experience.',
        clippingKicker: 'POSTCARD FROM TAOYUAN',
        resume: 'View Résumé',
        email: 'Email Me',
      },
      sceneLabels: {
        work: 'Paper Workshop',
        pavilion: 'Lakeside Pavilion',
        stage: 'Shadow Stage · Wooden Plaques',
      },
      work: {
        'education-agent': {
          label: 'Education Decision Agent',
          meta: 'Enigma AI (Suzhou) · AI Application Engineer · 2025.09–2026.08',
          title: 'Education Decision Agent',
          subtitle: 'Guiding users from a vague question to clear, actionable recommendations.',
          steps: ['Clarify', 'Retrieve', 'Tool Use', 'Recommend'],
          delivery: 'Led core R&D for the decision-support agent and contributed to the enterprise Agent platform.',
          method: 'Evolved rigid LangGraph flows into an Agent Harness architecture—connecting session memory, task planning, and tool execution into multi-turn clarification loops.',
          outcome: 'Unified clarification, knowledge retrieval, tool calling, and advice generation; integrated models, Agents, Skills, and enterprise knowledge with RBAC, approvals, auditing, and cost tracking.',
          tags: ['Agent Harness', 'LangGraph', 'Session Memory'],
        },
        'creative-tools': {
          label: 'Digital Art Asset SaaS',
          meta: 'FDE · Commercial Project · 2026.09–2026.11',
          title: 'Digital Art Asset Management SaaS',
          subtitle: 'Turning massive visual libraries into natural-language searchable assets with a four-track AI studio.',
          steps: ['Plan', 'Generate', 'Verify', 'Repair'],
          delivery: 'Shipped the semantic search pipeline from PoC to production and independently built a four-track AI creation studio.',
          method: 'Implemented auto-tagging, natural-language image search, and style clustering while balancing inference cost and latency. Covered images, decks, video, and comics with local inpainting, edit lineage, and resume checkpoints.',
          outcome: 'Closed the plan–generate–verify–repair loop with human review. Raised full-constraint pass rate on 20 HaloBench tasks from 65% to 80% at only +7% average cost.',
          tags: ['Multimodal Search', 'Agent Eval', 'Infinite Canvas'],
        },
        commerce: {
          label: 'Healthcare E-Com Automation',
          meta: 'Air A Med · AI Analyst · 2024.07–2025.07',
          title: 'Healthcare E-Commerce Automation',
          subtitle: 'Bringing automated ad bidding and product RAG into North American medical device e-commerce.',
          steps: ['Product Docs', 'RAG Retrieval', 'Response', 'Pre/Post-Sales'],
          delivery: 'Built the dynamic bidding module and a product-documentation RAG pipeline.',
          method: 'Integrated with Amazon Ads API to adjust bid weights using high-intent search conversion and competitor term distribution. Indexed manuals, fit guides, and troubleshooting docs with strict compliance boundaries.',
          outcome: 'Reduced wasted ad spend through automated bidding while powering localized North American customer support for pre-sales selection and self-service troubleshooting.',
          tags: ['Amazon Ads API', 'RAG', 'Support Automation'],
        },
      },
      pavilion: {
        filmNext: 'Switch Viewer Frame',
        items: {
          garmin: {
            pin: 'Big Fat Fish Bedtime',
            name: 'Big Fat Fish Calls You to Bed',
            kicker: 'Garmin Watch App · Smart Bedtime Nudge',
            summary: 'A proactive bedtime app built for my Garmin watch. Combining Garmin Sleep Coach’s daily sleep target with my usual sleep and wake habits, it works out when I actually need to hit the pillow—then Big Fat Fish pops up on the dial to nag me to bed, getting more persistent the later it gets.',
            caption: 'Demo voiceover is played via Mac.',
          },
          'agent-hub': {
            pin: 'Agent Hub',
            name: 'Agent Hub',
            kicker: 'Curated AI & Agent Sources',
            summary: 'Meaningful AI and Agent updates are scattered across blogs, release notes, and dev communities. Agent Hub gathers these first-hand sources in one place, organized by timeline and topic so you can catch up effortlessly.',
            caption: 'Visit Agent Hub',
            artifact: 'Planned to be open-sourced.',
          },
          film: {
            pin: 'Peach Blossom Spring',
            name: 'Peach Blossom Spring',
            kicker: 'Short Film · Pure GIF Editing',
            summary: 'An experimental short film cut and stitched entirely from GIFs—zero AI video generation used. Big Fat Fish drifts into Peach Blossom Spring in a wooden tub, shares a meal, and packs the whole mountain away on the way out. The lake and village on this site grew right out of that story.',
          },
        },
      },
      stage: {
        tennis: {
          plaque: 'Tennis',
          name: 'Tennis',
          line: "Started playing tennis in Florida over two years ago—and I'm still not a 3.0.",
        },
        chess: {
          plaque: 'Xiangqi',
          name: 'Chinese Chess',
          line: "Peaked at Amateur 6-1 on Tiantian Xiangqi, though I haven't played in ages.",
        },
        snooker: {
          plaque: 'Snooker',
          name: 'Snooker',
          line: "Deeply in love with snooker, but it's brutally hard—so I mostly stick to Chinese 8-ball.",
        },
        pingpong: {
          plaque: 'Ping-Pong',
          name: 'Table Tennis',
          line: 'Always played a bit of table tennis—solid backhand, completely nonexistent forehand.',
          backhand: 'backhand',
          forehand: 'forehand',
        },
      },
    },
  };

  let currentLang = 'zh';
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'en') currentLang = 'en';
  } catch {}

  const listeners = new Set();

  function applyStaticCopy() {
    const t = COPY[currentLang];
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    document.documentElement.dataset.lang = currentLang;
    document.title = t.docTitle;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t.metaDesc);
    for (const item of document.querySelectorAll('[data-nav-label]')) {
      item.textContent = t.nav[item.dataset.navLabel];
    }

    // Homepage copy
    const tagline = document.querySelector('.pond-tagline');
    if (tagline) tagline.innerHTML = t.home.taglineHtml;
    const role = document.querySelector('.pond-role');
    if (role) role.textContent = t.home.role;
    const introBody = document.querySelector('.pond-intro-body');
    if (introBody) introBody.innerHTML = t.home.introHtml;
    const contact = document.querySelector('.pond-contact');
    if (contact) contact.innerHTML = t.home.contactHtml;

    // About Me newspaper copy
    const editionSpans = document.querySelectorAll('.island-about-edition span');
    if (editionSpans[0]) editionSpans[0].textContent = t.about.editionLeft;
    if (editionSpans[1]) editionSpans[1].textContent = t.about.editionRight;
    const aboutName = document.querySelector('.island-about-name');
    if (aboutName) aboutName.textContent = t.about.name;
    const aboutDeck = document.querySelector('.island-about-deck');
    if (aboutDeck) aboutDeck.textContent = t.about.deck;
    const storyH3 = document.querySelector('.island-about-story h3');
    if (storyH3) storyH3.textContent = t.about.storyHeading;
    const storyP = document.querySelector('.island-about-story p');
    if (storyP) storyP.textContent = t.about.storyBody;
    const sideH3 = document.querySelector('.island-about-column-box h3');
    if (sideH3) sideH3.textContent = t.about.sideHeading;
    const sideP = document.querySelector('.island-about-column-box p');
    if (sideP) sideP.textContent = t.about.sideBody;
    const clipKicker = document.querySelector('.island-about-clipping-kicker');
    if (clipKicker) clipKicker.textContent = t.about.clippingKicker;
    const aboutLinks = document.querySelectorAll('.island-about-contact a');
    if (aboutLinks[0]) aboutLinks[0].textContent = t.about.resume;
    if (aboutLinks[1]) aboutLinks[1].textContent = t.about.email;

    // Update nav buttons that localize
    for (const aboutNav of document.querySelectorAll('.pond-about-nav')) {
      aboutNav.textContent = t.nav.about;
    }

    // Update language toggle buttons
    for (const btn of document.querySelectorAll('[data-lang-toggle]')) {
      btn.setAttribute('aria-label', t.nav.langLabel);
      btn.title = t.nav.langLabel;
      const zhSpan = btn.querySelector('[data-lang-opt="zh"]');
      const enSpan = btn.querySelector('[data-lang-opt="en"]');
      if (zhSpan) zhSpan.classList.toggle('is-active', currentLang === 'zh');
      if (enSpan) enSpan.classList.toggle('is-active', currentLang === 'en');
    }
  }

  function setLang(lang) {
    const next = lang === 'en' ? 'en' : 'zh';
    currentLang = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
    applyStaticCopy();
    for (const fn of listeners) fn(next, COPY[next]);
  }

  window.islandI18n = {
    get lang() { return currentLang; },
    get t() { return COPY[currentLang]; },
    setLang,
    toggle() { setLang(currentLang === 'zh' ? 'en' : 'zh'); },
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };

  document.addEventListener('DOMContentLoaded', () => {
    for (const btn of document.querySelectorAll('[data-lang-toggle]')) {
      btn.addEventListener('click', () => window.islandI18n.toggle());
    }
    applyStaticCopy();
  });
})();
