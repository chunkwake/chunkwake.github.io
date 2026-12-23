import { codeToHtml } from 'shiki';
import { CopyButton } from '@/components/copy-button';
import { chunkwakeTheme } from '@/lib/code-theme';

export async function CodeBlock({
  code,
  lang,
  title,
  badge,
  className,
  uiLang = 'en',
}: {
  code: string;
  lang: string;
  title: string;
  badge?: string;
  className?: string;
  uiLang?: 'ru' | 'en';
}) {
  const html = await codeToHtml(code, {
    lang,
    theme: chunkwakeTheme,
  });
  const copy = uiLang === 'ru' ? { label: 'Скопировать код', copied: 'Скопировано' } : { label: 'Copy code', copied: 'Copied' };

  return (
    <div className={`cw-window ${className ?? ''}`}>
      <div className="cw-window-bar">
        <span className="cw-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="cw-window-title">{title}</span>
        <CopyButton text={code} label={copy.label} copiedLabel={copy.copied} className="cw-window-copy" />
        <span className="cw-window-lang">{badge ?? lang}</span>
      </div>
      <div className="cw-shiki" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
