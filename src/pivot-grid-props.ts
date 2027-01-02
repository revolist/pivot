import type {} from '@revolist/pivot';
import type {} from '@revolist/revogrid-pro';

export type PivotGridProps = Partial<
  Pick<
    HTMLRevoGridElement,
    'multiRowHeader' | 'pivot' | 'pivotCharts' | 'pivotChartsUi'
  >
>;
