export type Payload = {
    /**
     * Hostname to connect to, with optional username
     * @example
     * 'example.home.arpa'
     * @example
     * 'me@example.home.arpa'
     */
    host: string;

    /**
     * Absolute path to the target directory/file.
     * @example
     * '/home/jamie/code/example-project'
     */
    path: string;
};

type PotentialPayload = {
    [k in keyof Payload]?: any;
};

const HOST_PATTERN = /^(?:[a-z0-9.-]+@)?(?:[a-z0-9-]+)(?:.[a-z0-9-]+)*$/i;
const PATH_PATTERN = /^(?:\/[a-z0-9. -]+){2,}$/i;

export function validatePayload(input: any): asserts input is Payload {
    // TODO: Use something like Zod
    if (typeof input !== 'object') throw new Error('Token an object');
    const { host, path } = input as PotentialPayload;
    const errors = [];

    // Validate host
    if (typeof host !== 'string') errors.push('Invalid target');
    else if (!host.match(HOST_PATTERN)) errors.push('Unsafe host');

    // Validate the path
    if (typeof path !== 'string') errors.push('Invalid path');
    else if (!path.match(PATH_PATTERN)) errors.push('Unsafe path');
}