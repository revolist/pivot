import type { DefineSetupFnComponent } from 'vue';
import type { FinancialPresetId } from './financial.pivot';
import type { FinancialPivotAction, FinancialPivotHeaderState } from './financial-pivot-header/financial-pivot-header';

declare module 'vue' {
  interface HTMLAttributes {
    [attribute: `data-${string}`]: string | number | boolean | undefined;
  }

  interface GlobalComponents {
    'financial-pivot-header': DefineSetupFnComponent<{
      state: FinancialPivotHeaderState;
      onFinancialPivotPresetSelect?: (event: CustomEvent<FinancialPresetId>) => void;
      onFinancialPivotConfiguratorToggle?: (event: CustomEvent) => void;
      onFinancialPivotExpandedToggle?: (event: CustomEvent) => void;
      onFinancialPivotAction?: (event: CustomEvent<FinancialPivotAction>) => void;
    }>;
  }
}
