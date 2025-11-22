import { SELF } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';

import { USAGE_MESSAGE } from '../src';

describe('fetch', () => {
  const workerUrl = 'https://vscode.tanner-mcleod.com';
  const user = 'me';
  const server = 'example';
  const domain = 'home.arpa';
  const fqdn = `${server}.${domain}`;
  const path = `/home/${user}/example-project`;

  async function expectRedirectTo(target: string) {
    const requestUrl = `${workerUrl}/${target}`;
    const response = await SELF.fetch(new Request(requestUrl, { redirect: 'manual' }));
    const result = { status: response.status, text: (await response.text()) || response.statusText };
    expect(result).to.deep.equal({ status: 302, text: 'Found' });
    expect(response.headers.get('location')).toBe(`vscode://vscode-remote/ssh-remote+${target}`);
  }

  async function expectErrorFor(target: string, expectedMessage: string) {
    const requestUrl = `${workerUrl}/${target}`;
    const response = await SELF.fetch(new Request(requestUrl, { redirect: 'manual' }));;
    expect(response.status, `status for '${target}'`).toBe(400);
    expect(await response.text(), `message for '${target}'`).toBe(expectedMessage);
  }

  it('returns usage message if no target is provided', async () => {
    await expectErrorFor('', USAGE_MESSAGE);
  });

  describe('redirects to', () => {
    it.each([
      `${server}${path}`,
      `${fqdn}${path}`,
      `${user}@${server}${path}`,
      `${user}@${fqdn}${path}`
    ])('/%s', async (target) => expectRedirectTo(target));
  });

  describe('errors on', () => {
    it.each([
      // No path:
      server,
      fqdn,
      `${user}@${server}`,
      `${user}@${fqdn}`,

      // Path is root:
      `${server}/`,
      `${fqdn}/`,
      `${user}@${server}/`,
      `${user}@${fqdn}/`,

      // Invalid characters:
      `space character${path}`,
      `?query=param${path}`
    ])('%s', async (target: string) => {

      await expectErrorFor(server, 'Invalid target');
    });
  });

  // TODO Test rules
  it.todo('errors if host is not allowed');
  it.todo('errors if path is not allowed');
});
