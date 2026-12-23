import { readFileSync } from 'node:fs';
import path from 'node:path';
import { abScenarios, benchmarksData, labScenarios } from './benchmarks';
import { pluginGate } from './plugins';
import type { Lang } from './i18n';

function plain(value: string) {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function gateText(lang: Lang) {
  const enabled = pluginGate?.enabled ?? 100;
  const total = pluginGate?.total ?? 100;
  return lang === 'ru' ? `${enabled} из ${total}` : `${enabled} of ${total}`;
}

function performanceText(lang: Lang) {
  const startup = benchmarksData.lab?.startup ?? { chunkwake: '0.6–0.9', vanilla: '6.6–11.4' };
  const join = labScenarios.find((scenario) => scenario.id === 'join');
  const cows = abScenarios.find((scenario) => scenario.id === 'cows1000');
  const rounds = benchmarksData.ab?.rounds ?? 5;
  const rawWins = cows?.delta?.wins ?? '5/5';
  const wins = rawWins.includes('/') ? rawWins.split('/')[0] : rawWins;
  const p = cows?.delta?.pBetter ?? '0.031';
  const cwTps = cows?.chunkwake.tps ?? '19.99';
  const paperTps = cows?.paper.tps ?? '20.00';
  const joinCw = join?.chunkwake.p95 ?? '11.1–25.5';
  const joinVanilla = join?.vanilla.p95 ?? '845–860';

  if (lang === 'en') {
    return `On the project bench startup takes ${startup.chunkwake} s versus ${startup.vanilla} s for vanilla, and 20 bots joining give p95 ${joinCw} ms versus ${joinVanilla} ms. A/B on 1000 cows: p99 is lower for Chunkwake in ${wins} of ${rounds} rounds, p=${p}, TPS ${cwTps} versus ${paperTps}. Numbers depend on the world, plugins and hardware. Exact values and caveats are on the benchmarks page and in docs/perf.md.`;
  }
  return `На стенде проекта запуск занимает ${startup.chunkwake} с против ${startup.vanilla} с у ванили, а вход 20 ботов даёт p95 ${joinCw} мс против ${joinVanilla} мс. A/B на 1000 коровах: p99 ниже у Chunkwake в ${wins} из ${rounds} раундов, p=${p}, TPS ${cwTps} против ${paperTps}. Цифры зависят от мира, плагинов и железа. Точные значения и оговорки — на странице замеров и в docs/perf.md.`;
}

/**
 * FAQPage JSON-LD built from the same MDX file the page renders, replacing the
 * small dynamic MDX components with the numbers they show on the page.
 */
export function getFaqJsonLd(lang: Lang) {
  const file = path.join(process.cwd(), 'content', 'docs', lang === 'en' ? 'faq.en.mdx' : 'faq.mdx');
  const source = readFileSync(file, 'utf8')
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/<GateCount[^>]*\/>/g, gateText(lang))
    .replace(/<FaqPerformance[^>]*\/>/g, performanceText(lang));

  const parts = source.split(/^##\s+(.+)$/m);
  const mainEntity: {
    '@type': 'Question';
    name: string;
    acceptedAnswer: { '@type': 'Answer'; text: string };
  }[] = [];

  for (let index = 1; index + 1 < parts.length; index += 2) {
    const name = plain(parts[index]);
    const text = plain(parts[index + 1]);
    if (!name || !text) continue;
    mainEntity.push({
      '@type': 'Question',
      name,
      acceptedAnswer: { '@type': 'Answer', text },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity,
  };
}
