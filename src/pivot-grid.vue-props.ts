import RevoGrid from '@revolist/vue3-datagrid';
import type { PivotConfig } from '@revolist/pivot';
import type { DefineSetupFnComponent } from 'vue';
import type { PivotGridProps } from './pivot-grid-props';

type GridProps = InstanceType<typeof RevoGrid>['$props'] & PivotGridProps & {
  onPivotConfigUpdate?: (event: CustomEvent<PivotConfig>) => void;
};

export default RevoGrid as DefineSetupFnComponent<GridProps>;
