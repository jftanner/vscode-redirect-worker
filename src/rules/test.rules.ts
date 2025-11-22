import type { Ruleset } from '../rules';

// Allow everything for testing, for now.
// TODO Use proper rules
export default [
    {
        type: 'allow'
    }
] as const satisfies Ruleset;