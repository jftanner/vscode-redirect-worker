import { SELF } from 'cloudflare:test';
import { describe, it, expect, suite } from 'vitest';

import { USAGE_MESSAGE } from '../src';

describe('VSCode Redirect', () => {
  const workerUrl = 'https://vscode.tanner-mcleod.com';
  const user = 'me';
  const server = 'example';
  const domain = 'home.arpa';
  const fqdn = `${server}.${domain}`;
  const path = `/home/${user}/example-project`;

  async function expectRedirectTo(target: string) {
    const requestUrl = `${workerUrl}/${target}`;
    const response = await SELF.fetch(new Request(requestUrl, { redirect: 'manual' }));;
    const message = await response.text().catch(() => undefined);
    expect(response.status, message).toBe(302);
    expect(response.headers.get('location')).toBe(`vscode://vscode-remote/ssh-remote+${target}`);
  }

  async function expectErrorFor(target: string, expectedMessage: string) {
    const requestUrl = `${workerUrl}/${target}`;
    const response = await SELF.fetch(new Request(requestUrl, { redirect: 'manual' }));;
    expect(response.status, `status for '${target}'`).toBe(400);
    expect(await response.text(), `message for '${target}'`).toBe(expectedMessage);
  }

  it('accepts a server name and path', async () => {
    await expectRedirectTo(`${server}${path}`);
  });

  it('accepts a FQDN and path', async () => {
    await expectRedirectTo(`${fqdn}${path}`);
  });

  it('accepts a user, server, and path', async () => {
    await expectRedirectTo(`${user}@${server}${path}`);
  });

  it('accepts a user, FQDN, and path', async () => {
    await expectRedirectTo(`${user}@${fqdn}${path}`);
  });

  it('returns usage message if no target is provided', async () => {
    await expectErrorFor('', USAGE_MESSAGE);
  });

  describe('errors on invalid targets', () => {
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

  it.todo('errors if host is not allowed');
  it.todo('errors if path is not allowed');
});
