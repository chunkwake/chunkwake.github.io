'use client';

import { useMemo, useState } from 'react';
import { CopyButton } from '@/components/copy-button';

const ui = {
  ru: {
    title: 'Команды для вашего каталога',
    lead: 'Укажите каталог сервера и при необходимости включите неинтерактивный мастер.',
    dir: 'Каталог сервера (--dir)',
    yes: 'Без интерактивного мастера (--yes) — для SSH без терминала, контейнера или скрипта',
    setup: 'Первый запуск',
    doctor: 'Проверка',
    run: 'Запуск',
    copy: 'Скопировать команду',
    copied: 'Скопировано',
  },
  en: {
    title: 'Commands for your directory',
    lead: 'Pick the server directory and enable the non-interactive wizard when needed.',
    dir: 'Server directory (--dir)',
    yes: 'No interactive wizard (--yes) — for SSH without a terminal, containers or scripts',
    setup: 'First run',
    doctor: 'Check',
    run: 'Start',
    copy: 'Copy command',
    copied: 'Copied',
  },
} as const;

function shellArg(value: string) {
  const dir = value.trim() || './server';
  if (/^[A-Za-z0-9_./\\:-]+$/.test(dir)) return dir;
  return `"${dir.replace(/"/g, '\\"')}"`;
}

export function SetupBuilder({ lang = 'ru' }: { lang?: 'ru' | 'en' }) {
  const t = ui[lang];
  const [dir, setDir] = useState('./server');
  const [yes, setYes] = useState(false);

  const commands = useMemo(() => {
    const arg = shellArg(dir);
    return [
      { label: t.setup, command: `chunkwake setup --dir ${arg}${yes ? ' --yes' : ''}` },
      { label: t.doctor, command: `chunkwake doctor --dir ${arg}` },
      { label: t.run, command: `chunkwake run --dir ${arg}` },
    ];
  }, [dir, t.doctor, t.run, t.setup, yes]);

  return (
    <section className="cw-setup-builder" aria-labelledby="cw-setup-builder-title">
      <div className="cw-setup-builder-head">
        <h3 id="cw-setup-builder-title">{t.title}</h3>
        <p>{t.lead}</p>
      </div>

      <div className="cw-setup-builder-fields">
        <label className="cw-setup-builder-dir">
          <span>{t.dir}</span>
          <input
            type="text"
            value={dir}
            onChange={(event) => setDir(event.target.value)}
            placeholder="./server"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
          />
        </label>
        <label className="cw-setup-builder-check">
          <input type="checkbox" checked={yes} onChange={(event) => setYes(event.target.checked)} />
          <span>{t.yes}</span>
        </label>
      </div>

      <div className="cw-setup-builder-list">
        {commands.map((item) => (
          <div className="cw-setup-builder-row" key={item.label}>
            <span className="cw-setup-builder-label">{item.label}</span>
            <div className="cw-command cw-command-wide">
              <span className="cw-command-prompt" aria-hidden="true">
                $
              </span>
              <code>{item.command}</code>
              <CopyButton text={item.command} label={t.copy} copiedLabel={t.copied} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
