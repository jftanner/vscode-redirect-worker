import type { Target } from './Target';
import defaultRules from './rules/default.rules';
import testRules from './rules/test.rules';

const rulesets = {
    default: defaultRules,
    test: testRules
} as const;

// TODO Use branded strings to make this safer.
type PatternMatcher = {
    type: 'pattern';
    pattern: RegExp;
};
type PrefixMatcher = {
    type: 'prefix';
    prefix: string;
    ignoreCase?: boolean;
};
type ExactMatcher = {
    type: 'exact';
    value: string;
    ignoreCase?: boolean;
};
type ListMatcher = {
    type: 'oneOf';
    options: string[];
    ignoreCase?: boolean;
};
type Matcher = PatternMatcher | PrefixMatcher | ExactMatcher | ListMatcher;
type BaseRule = {
    type: string;
    user?: Matcher;
    host?: Matcher;
    path?: Matcher;
};
type AllowRule = { type: 'allow'; } & BaseRule;
type DenyRule = { type: 'deny'; } & BaseRule;
export type Rule = Readonly<AllowRule | DenyRule>;
export type Ruleset = Readonly<Rule[]>;

export function loadRuleset(name: keyof typeof rulesets): IsAllowedFn {
    const ruleset = rulesets[name];
    return isAllowed.bind(null, ruleset);
}

/**
 * Returns the result (allowed or denied) for the first rule in the given
 * ruleset that matches both the provided host and path.
 * 
 * If no rules match, defaults to deny.
 * 
 * @returns `true` for allow, `false` for deny
 */
export type IsAllowedFn = (target: Target) => boolean;
function isAllowed(ruleset: Ruleset, target: Target): boolean {
    const { user, host, path } = target;
    const rule = ruleset.find(rule => {
        if (!ruleMatches(rule.user, user)) return false;
        if (!ruleMatches(rule.host, host)) return false;
        if (!ruleMatches(rule.path, path)) return false;
        return true;
    });
    const allow = rule?.type === 'allow';
    // TODO Log quietly during testing
    // console.log({ target, rule, allow });
    return allow;
}

function ruleMatches(matcher: Matcher | undefined, value: string): boolean {
    if (!matcher) return true; // Undefined rules always match
    switch (matcher.type) {
        case 'pattern':
            return matcher.pattern.test(value);
        case 'prefix':
            return matcher.ignoreCase
                ? value.toLowerCase().startsWith(matcher.prefix.toLowerCase())
                : value.startsWith(matcher.prefix);
        case 'exact':
            return matcher.ignoreCase
                ? value.toLowerCase() === matcher.value.toLowerCase()
                : value === matcher.value;
        case 'oneOf': {
            const actualValue = matcher.ignoreCase ? value.toLowerCase() : value;
            return matcher.options.some(option => {
                const requiredValue = matcher.ignoreCase ? option.toLowerCase() : option;
                return actualValue === requiredValue;
            });
        }
        default:
            console.error(`Unknown matcher type: '${(matcher as any).type}'`);
            return false;
    }
}
