import { CopyButton } from './copy-button';

export function CommandLine({ command, lang = 'en' }: { command: string; lang?: 'ru' | 'en' }) {
  const ru = lang === 'ru';

  return (
    <div className="cw-command">
      <span className="cw-command-prompt" aria-hidden="true">
        $
      </span>
      <code>{command}</code>
      <CopyButton
        text={command}
        label={ru ? 'Скопировать команду' : 'Copy command'}
        copiedLabel={ru ? 'Скопировано' : 'Copied'}
      />
    </div>
  );
}
