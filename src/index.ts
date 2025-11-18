/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import { base64UrlDecode } from './encoding';
import { validatePayload } from './payload';

export default {
    async fetch(request, env, ctx): Promise<Response> {
        const url = new URL(request.url);
        const pathname = url.pathname;

        // Root with no token => simple help message
        if (pathname === "/" || pathname === "") {
            return new Response(
                "Usage: https://vscode.tanner-mcleod.com/<base64url(JSON)>",
                { status: 400, headers: { "content-type": "text/plain" } }
            );
        }

        // Strip the leading '/'
        const token = pathname.slice(1);

        let targetUrl: string;
        try {
            const decoded = base64UrlDecode(token);
            const payload = JSON.parse(decoded);
            validatePayload(payload);
            const { host, path } = payload;
            targetUrl = [
                `vscode://vscode-remote/ssh-remote+`,
                encodeURIComponent(host),
                path
            ].join('');
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Invalid request';
            return new Response(message, { status: 400 });
        }

        return Response.redirect(targetUrl, 302);
    },
} satisfies ExportedHandler<Env>;