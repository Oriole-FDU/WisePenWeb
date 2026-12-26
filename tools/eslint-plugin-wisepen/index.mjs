import { noUnnecessaryUsePrefix } from './hooks.mjs';
import { importBoundaries } from './import-boundaries.mjs';
import { reactComponent, reactNamespace } from './react.mjs';

export default {
  meta: { name: 'wisepen' },
  rules: {
    'import-boundaries': importBoundaries,
    'react-namespace': reactNamespace,
    'react-component': reactComponent,
    'no-unnecessary-use-prefix': noUnnecessaryUsePrefix,
  },
};
