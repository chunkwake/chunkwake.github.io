import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { CommandsReference } from './commands-reference';
import { DocsArchitecture } from './docs-architecture';
import { FeatureMatrix } from './feature-matrix';
import { LangIcon } from './lang-icon';
import { FaqPerformance, GateCount, GateRunLine, GateSummary } from './live-stats';
import { MatrixTotals } from './matrix-totals';
import { MigrationChecklist } from './migration-checklist';
import { SetupBuilder } from './setup-builder';
import { TerminalDemo } from './terminal-demo';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    CommandsReference,
    DocsArchitecture,
    FaqPerformance,
    FeatureMatrix,
    GateCount,
    GateRunLine,
    GateSummary,
    LangIcon,
    MatrixTotals,
    MigrationChecklist,
    SetupBuilder,
    TerminalDemo,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
