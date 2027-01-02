import type {
  PivotChartsConfig,
  PivotChartsUiConfig,
  PivotConfig,
} from '@revolist/pivot';
import type { MultiRowHeaderConfig } from '@revolist/revogrid-pro';
import 'vue';

declare module 'vue' {
  interface HTMLAttributes {
    [attribute: `data-${string}`]: string | number | boolean | null | undefined;
  }
}

// The pinned Trial declarations expose these bindings on the grid element.
declare module '@revolist/revogrid' {
  namespace JSX {
    interface RevoGrid {
      pivot?: Partial<PivotConfig>;
      pivotCharts?: PivotChartsConfig;
      pivotChartsUi?: PivotChartsUiConfig;
      multiRowHeader?: MultiRowHeaderConfig;
      onPivotConfigUpdate?: (event: CustomEvent<PivotConfig>) => void;
    }
  }
}
