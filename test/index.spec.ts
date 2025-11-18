import { SELF } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';
import { base64UrlEncode } from '../src/encoding';
import type { Payload } from '../src/payload';


describe('VSCode Redirect Worker', () => {
  const domain = 'vscode.tanner-mcleod.com';

  function generateTestData(options?: Partial<Payload>) {
    const {
      host = 'example.home.arpa',
      path = '/home/user/example-project'
    } = options ?? {};
    const payload: Payload = {host, path};
    const json = JSON.stringify(payload, null, 0);
    const token = base64UrlEncode(json);
    const expected = `vscode://vscode-remote/ssh-remote+${host}${path}`;
    return { token, expected };
  }

  it('redirects to a host and path', async () => {
    const { token, expected } = generateTestData();
    const response = await SELF.fetch(new Request(`https://${domain}/${token}`, { redirect: 'manual' }));
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe(expected);
  });

  it.todo('redirects when a user is provided', async () => {
    const { token, expected } = generateTestData({ host: 'me@example.home.arpa' });
    const response = await SELF.fetch(new Request(`https://${domain}/${token}`, { redirect: 'manual' }));
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe(expected);
  });
});
