'use client';

import { useState } from 'react';
import { CopyButton } from './copy-button';
import { LangIcon } from './lang-icon';
import { handleTabListKeyDown } from '@/lib/tablist';

export type CodeTab = {
  id: string;
  label: string;
  code: string;
  html: string;
  icon?: 'java' | 'kotlin';
};

export function CodeTabs({
  tabs,
  badge,
  uiLang = 'en',
}: {
  tabs: CodeTab[];
  badge?: string;
  uiLang?: 'ru' | 'en';
}) {
  const [active, setActive] = useState(tabs[0]?.id);
  const activeTab = tabs.find((tab) => tab.id === active);
  const copy = uiLang === 'ru' ? { label: 'Скопировать код', copied: 'Скопировано' } : { label: 'Copy code', copied: 'Copied' };

  return (
    <div className="cw-window cw-code-tabs">
      <div className="cw-window-bar">
        <span className="cw-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>

        <div
          className="cw-code-tabs-list"
          role="tablist"
          aria-label="Language"
          onKeyDown={handleTabListKeyDown}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              tabIndex={active === tab.id ? 0 : -1}
              className={`cw-code-tab${active === tab.id ? ' is-active' : ''}`}
              onClick={() => setActive(tab.id)}
            >
              {tab.icon ? <LangIcon lang={tab.icon} /> : null}
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab?.code ? (
          <CopyButton
            key={activeTab.id}
            text={activeTab.code}
            label={copy.label}
            copiedLabel={copy.copied}
            className="cw-window-copy"
          />
        ) : null}
        {badge ? <span className="cw-window-lang">{badge}</span> : null}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          hidden={active !== tab.id}
          className="cw-shiki cw-code-panel"
          dangerouslySetInnerHTML={{ __html: tab.html }}
        />
      ))}
    </div>
  );
}
