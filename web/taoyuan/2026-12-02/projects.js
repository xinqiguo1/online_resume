const projects = [
  {
    id: 'education-agent',
    title: '教育决策 Agent',
    role: 'AI 应用工程师',
    organization: '苏州英格玛人工智能',
    date: '2025.09–2026.08',
    subtitle: '让用户从一个模糊的问题，走到能理解、能执行的建议。',
    challenge: '用户往往说不清要问什么，集中给出大量专业信息也会增加决策负担。',
    delivery: '负责决策辅助 Agent 核心研发，并参与企业 Agent 平台建设。',
    method: '推动 LangGraph 固定工作流向 Agent Harness 演进，将会话记忆、任务规划和工具执行接到多轮澄清过程中。根据用户路径和反馈迭代分步拆解与连续追问。',
    outcome: '打通需求澄清、知识检索、工具调用与建议生成。参与将模型、Agent、Skill 和企业知识纳入统一平台，贯通权限校验、审批、审计与成本追踪。',
    steps: ['需求澄清', '知识检索', '工具调用', '生成建议'],
    tags: ['Agent Harness', 'LangGraph', '会话记忆'],
  },
  {
    id: 'creative-tools',
    title: '数字艺术资产管理 SaaS',
    role: 'FDE · 商业项目',
    date: '2026.09–2026.11',
    subtitle: '把海量视觉素材变成能用自然语言查找的资产，并做出四轨 AI 创作工作台。',
    challenge: '创作者要在大量非结构化素材中找灵感，常常难以通过文件名和人工标签找到所需内容。',
    delivery: '将语义检索链路从 PoC 推进到生产，并独立研发四轨 AI 创作工作台。',
    method: '实现素材自动打标、自然语言语义搜图和相似风格聚类，平衡推理成本与检索延迟。工作台覆盖图片、PPT、视频与漫画，支持局部修复、编辑血缘和断点恢复。',
    outcome: '在创作工作台中集成规划、生成、校验、修复闭环，支持人工审阅。在简历记录的 HaloBench 20 项任务上，全约束通过率从 65% 提升到 80%，平均成本增加 7%。',
    steps: ['规划', '生成', '校验', '修复'],
    tags: ['多模态检索', 'Agent 评测', '无限画布'],
  },
  {
    id: 'commerce',
    title: '医疗电商自动化',
    role: 'AI 分析师',
    organization: 'Air A Med',
    date: '2024.07–2025.07',
    subtitle: '把广告竞价与产品知识检索接入北美医疗器械电商的实际工作流。',
    challenge: '人工盯盘难以及时调整投放。产品选型错配、安装与使用门槛也会带来退货损耗。',
    delivery: '构建动态竞价模块和基于产品资料的 RAG 检索链路。',
    method: '对接 Amazon Ads API，结合高意向搜索词转化和竞品词分布调整出价权重。基于说明书、适配指南和售后手册构建知识检索，并梳理客户咨询中的专业与合规边界。',
    outcome: '自动化投放用于减少低效流量消耗。知识链路用于售前选型和售后自排查，并支持北美客服场景的本土化回答。',
    steps: ['产品文档', '知识检索', '组织回答', '选型与售后'],
    tags: ['Amazon Ads API', 'RAG', '客服自动化'],
  },
];

const projectById = Object.fromEntries(projects.map(project => [project.id, project]));

function renderFlow(project) {
  return `<div class="flow">
    <span class="flow-label">工程流程示意</span>
    <ol>${project.steps.map(step => `<li>${step}</li>`).join('')}</ol>
  </div>`;
}

function renderCaseBody(project, heading = 'h2') {
  return `<div class="case-lede">
    <p class="eyebrow">${[project.role, project.organization, project.date].filter(Boolean).join(' · ')}</p>
    <${heading} id="case-title" tabindex="-1">${project.title}</${heading}>
    <p class="case-subtitle">${project.subtitle}</p>
  </div>
  ${renderFlow(project)}
  <div class="case-sections">
    <section><h3>遇到的问题</h3><p>${project.challenge}</p></section>
    <section><h3>我怎么做</h3><p>${project.method}</p></section>
    <section><h3>交付与结果</h3><p>${project.outcome}</p></section>
  </div>
  <ul class="tags" aria-label="相关技术">${project.tags.map(tag => `<li>${tag}</li>`).join('')}</ul>`;
}

const caseDialog = document.querySelector('#case-dialog');
if (caseDialog) {
  const caseContent = caseDialog.querySelector('.case-content');
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-case]');
    if (trigger) {
      const project = projectById[trigger.dataset.case];
      if (!project) return;
      caseContent.innerHTML = renderCaseBody(project);
      caseDialog.showModal();
      caseDialog.scrollTop = 0;
    }
    if (event.target === caseDialog) caseDialog.close();
  });
}
