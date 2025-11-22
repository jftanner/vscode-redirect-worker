import type { Ruleset } from '../rules';

export default [
    {
        type: 'allow',
        user: { type: 'exact', value: 'clipboard' },
        host: { type: 'pattern', pattern: /^hephaestus(?:\.home\.arpa)?&/i },
        path: { type: 'prefix', prefix: '/home/clipboard' }
    },
    {
        type: 'allow',
        user: { type: 'exact', value: 'jamie' },
        host: { type: 'pattern', pattern: /^hephaestus(?:\.home\.arpa)?&/i },
        path: { type: 'prefix', prefix: '/home/jamie' }
    },
    {
        type: 'allow',
        host: { type: 'pattern', pattern: /^nyx(?:\.home\.arpa)?&/i },
    }
] as const satisfies Ruleset;