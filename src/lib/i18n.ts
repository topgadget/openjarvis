export const LANGS = ['zh', 'en'];

export type Lang = (typeof LANGS)[number];

export const UI: Record<Lang, Record<string, string>> = {
  zh: {
    site: 'RoboCamp',
    tagline: '选一个想造的机器人，倒推你需要学的每一块知识',
    builds: '建造主线',
    disciplines: '学科板块',
    labs: '交互式实验室',
    glossary: '术语表',
    components: '部件百科',
    tools: '工具箱',
    resources: '资源导航',
    support: '支持我们',
    prereqs: '前置章节',
    quiz: '自测',
    hands_on: '动手实验',
    pitfalls: '常见坑与排错',
    citations: '来源与许可',
    materials: '材料',
    steps: '步骤',
    expected: '预期现象',
    deliverable: '本阶段产出',
    learn: '本阶段要掌握的知识单元',
    stages: '建造阶段',
    level: '级别',
    status: '状态',
    stats: '内容统计',
    answer: '答案',
    check: '提交本题',
    caption: '图注',
    lang: '语言',
    pending_en: '正文是中文母版，英文对照在 M2 按章补齐（术语与标题已双语）',
    outline: '章节大纲',
    hours: '预计学时',
    planned: '待产出',
    produced: '已产出',
  },
  en: {
    site: 'RoboCamp',
    tagline: 'Pick a robot to build, then learn backwards from it',
    builds: 'Build tracks',
    disciplines: 'Disciplines',
    labs: 'Interactive labs',
    glossary: 'Glossary',
    components: 'Components',
    tools: 'Toolbox',
    resources: 'Resources',
    support: 'Support us',
    prereqs: 'Prerequisites',
    quiz: 'Self-check',
    hands_on: 'Hands-on',
    pitfalls: 'Common pitfalls',
    citations: 'Sources & licenses',
    materials: 'Materials',
    steps: 'Steps',
    expected: 'Expected result',
    deliverable: 'Stage deliverable',
    learn: 'Knowledge units in this stage',
    stages: 'Build stages',
    level: 'Level',
    status: 'Status',
    stats: 'Content stats',
    answer: 'Answer',
    check: 'Check this question',
    caption: 'Caption',
    lang: 'Language',
    pending_en: 'This page is the Chinese master text; the English pair lands in M2 (titles and glossary are already bilingual)',
    outline: 'Lesson outlines',
    hours: 'Estimated hours',
    planned: 'Planned',
    produced: 'Produced',
  },
};

export function t(lang: Lang, key: string): string {
  return UI[lang]?.[key] ?? UI.zh[key] ?? key;
}

export function pick(lang: Lang, pair: { zh: string; en: string }): string {
  return lang === 'en' ? pair.en : pair.zh;
}
