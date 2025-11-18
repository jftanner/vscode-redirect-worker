export function base64UrlDecode(input: string): string {
    const padded = input + '='.repeat((4 - input.length % 4) % 4);
    const b64 = padded.replace(/-/g, '+').replaceAll(/_/g, '/');
    return atob(b64);
}

export function base64UrlEncode(input: string): string {
    const b64Url = btoa(input)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
    return b64Url;
}