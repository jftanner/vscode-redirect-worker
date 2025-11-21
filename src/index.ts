const TARGET_PATTERN = /^\/(?<host>[a-z0-9@.-]+)(?<path>\/[a-z0-9/.-]+)$/i;
const HOST_PATTERN = /^(?:[a-z0-9.-]+@)?(?:[a-z0-9-]+)(?:.[a-z0-9-]+)*$/i;
const PATH_PATTERN = /^(?:\/[a-z0-9. -]+){2,}$/i;

export const USAGE_MESSAGE = 'Usage: https://vscode.tanner-mcleod.com/<[user@]host>/<path>';

export default {
    async fetch(request, env, ctx): Promise<Response> {
        const url = new URL(request.url);
        const pathname = url.pathname;

        // Root with no token => simple help message
        if (pathname === "/" || pathname === "") {
            // TODO: Are the content-headers necessary?
            return new Response(USAGE_MESSAGE, { status: 400, headers: { "content-type": "text/plain" } });
        }

        // Parse the target
        const { host, path } = pathname.match(TARGET_PATTERN)?.groups || {};
        if (!host || !path) return new Response('Invalid target', { status: 400 });
        if (!host.match(HOST_PATTERN)) return new Response('Invalid target host', { status: 400 });
        if (!path.match(PATH_PATTERN)) return new Response('Invalid target path', { status: 400 });

        // TODO: Restrict target hosts/users

        const targetUrl = `vscode://vscode-remote/ssh-remote+${host}${path}`;
        return Response.redirect(targetUrl, 302);
    },
} satisfies ExportedHandler<Env>;