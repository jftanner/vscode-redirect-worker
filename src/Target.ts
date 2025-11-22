import { StatusError } from './StatusError';

export const TARGET_PATTERN = /^\/(?:(?<user>[^@/]+)@)?(?<host>[^/]+)(?<path>\/.+)$/i;
export const USER_PATTERN = /^[a-z0-9.-]+$/i;
export const HOST_PATTERN = /^(?:[a-z0-9.-]+@)?(?:[a-z0-9-]+)(?:.[a-z0-9-]+)*$/i;
export const PATH_PATTERN = /^(?:\/[a-z0-9. -]+){2,}$/i;

export class Target {
    readonly user: string;
    readonly host: string;
    readonly path: string;

    constructor(pathname: string) {
        const { user = '', host = '', path = '' } = pathname.match(TARGET_PATTERN)?.groups || {};
        if (!host || !path) throw new StatusError(400, 'Invalid target');
        if (user && !user.match(USER_PATTERN)) throw new StatusError(400, 'Invalid user');
        if (!host.match(HOST_PATTERN)) throw new StatusError(400, 'Invalid host');
        if (!path.match(PATH_PATTERN)) throw new StatusError(400, 'Invalid path');
        this.user = user;
        this.host = host;
        this.path = path;
    }

    toString() {
        return (this.user ? `${this.user}@` : '') + this.host + this.path;
    }

    get vscodeSSH(): string {
        return `vscode://vscode-remote/ssh-remote+${this}`;
    }
}