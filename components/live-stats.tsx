import Link from 'next/link';
import { benchmarksData, labScenarios, abScenarios } from '@/lib/benchmarks';
import { pluginGate } from '@/lib/plugins';
import { links } from '@/lib/shared';
import type { Lang } from '@/lib/i18n';

function gateNumbers() {
  return {
    enabled: pluginGate?.enabled ?? 100,
    total: pluginGate?.total ?? 100,
    jars: pluginGate?.jars ?? 104,
    date: pluginGate?.date ?? '2026-11-24',
  };
}

function shortDate(value: string) {
  const [year, month, day] = value.split('-');
  return day ? `${day}.${month}` : value;
}

export function GateCount({ lang }: { lang: Lang }) {
  const gate = gateNumbers();
  return (
    <strong>
      {gate.enabled} {lang === 'ru' ? 'из' : 'of'} {gate.total}
    </strong>
  );
}

export function GateSummary({ lang }: { lang: Lang }) {
  const gate = gateNumbers();
  if (lang === 'en') {
    return (
      <>
        The gate of {gate.date} was <strong>{gate.enabled} of {gate.total}</strong>, {gate.jars} jars
        including libraries, with no failed/loaderr/skipped/panics.
      </>
    );
  }
  const [year, month, day] = gate.date.split('-');
  return (
    <>
      Гейт {day}.{month}.{year} — <strong>{gate.enabled} из {gate.total}</strong>, {gate.jars} jar&apos;а с
      библиотеками, без failed/loaderr/skipped/panics.
    </>
  );
}

export function GateRunLine({ lang }: { lang: Lang }) {
  const gate = gateNumbers();
  if (lang === 'en') {
    return (
      <>
        Plugin gate: <strong>{gate.enabled} of {gate.total}</strong> in the {shortDate(gate.date)} run;
        details are on the <Link href="/en/compatibility">compatibility page</Link>.
      </>
    );
  }
  return (
    <>
      Гейт плагинов: <strong>{gate.enabled} из {gate.total}</strong> в прогоне {shortDate(gate.date)};
      детали — на <Link href="/ru/compatibility">странице совместимости</Link>.
    </>
  );
}

export function FaqPerformance({ lang }: { lang: Lang }) {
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
    return (
      <>
        On the project bench startup takes {startup.chunkwake} s versus {startup.vanilla} s for vanilla,
        and 20 bots joining give p95 {joinCw} ms versus {joinVanilla} ms. A/B on 1000 cows: p99 is lower
        for Chunkwake in {wins} of {rounds} rounds, p={p}, TPS {cwTps} versus {paperTps}. Numbers depend on
        the world, plugins and hardware. Exact values and caveats are on the{' '}
        <Link href="/en/benchmarks">benchmarks page</Link> and in{' '}
        <a href={links.perf}>docs/perf.md</a>.
      </>
    );
  }

  return (
    <>
      На стенде проекта запуск занимает {startup.chunkwake} с против {startup.vanilla} с у ванили, а вход
      20 ботов даёт p95 {joinCw} мс против {joinVanilla} мс. A/B на 1000 коровах: p99 ниже у Chunkwake в{' '}
      {wins} из {rounds} раундов, p={p}, TPS {cwTps} против {paperTps}. Цифры зависят от мира, плагинов и
      железа. Точные значения и оговорки — на{' '}
      <Link href="/ru/benchmarks">странице замеров</Link> и в <a href={links.perf}>docs/perf.md</a>.
    </>
  );
}
