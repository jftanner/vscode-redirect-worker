import { loadRuleset } from './rules';
import { StatusError } from './StatusError';
import { Target } from './Target';

export const USAGE_MESSAGE = 'Usage: https://vscode.tanner-mcleod.com/<[user@]host>/<path>';

export default {
    async fetch(request, env, ctx): Promise<Response> {
        const url = new URL(request.url);
        const pathname = url.pathname;

        // Root with no token => simple help message
        if (pathname === "/" || pathname === "") {
            return new Response(USAGE_MESSAGE, { status: 400 });
        }

        try {
            // TODO Refactor everything to use env and ctx
            const isAllowed = await loadRuleset(env.RULESET);
            const target = new Target(pathname);
            if (!isAllowed(target)) return new Response('Target is not allowed', { status: 403 });
            return Response.redirect(target.vscodeSSH, 302);
        }
        catch (error) {
            console.error(error);
            if (env.DEBUG_MODE === 'true') {
                if (error instanceof StatusError) return new Response(error.message, { status: error.status });
                if (error instanceof Error) return new Response(error.message, { status: 500 });
                else return new Response('Unknown error', { status: 500 });
            }

            return error instanceof StatusError
                ? new Response(error.exposedMessage, { status: error.status })
                : new Response('Something went wrong', { status: 500 });
        }
    }
} satisfies ExportedHandler<Env>;