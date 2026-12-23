import type { KeyboardEvent } from 'react';

/**
 * Roving arrow-key navigation for a `role="tablist"` container. Works with
 * the existing buttons (focus moves and the focused tab is activated).
 */
export function handleTabListKeyDown(event: KeyboardEvent<HTMLElement>) {
  const key = event.key;
  if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;

  const tabs = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'),
  );
  if (tabs.length === 0) return;

  const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
  let next = current >= 0 ? current : 0;

  if (key === 'ArrowRight') next = (next + 1) % tabs.length;
  if (key === 'ArrowLeft') next = (next - 1 + tabs.length) % tabs.length;
  if (key === 'Home') next = 0;
  if (key === 'End') next = tabs.length - 1;

  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}
