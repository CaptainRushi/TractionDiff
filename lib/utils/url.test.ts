import { describe, expect, it } from 'vitest';
import { isPrivateAddress, rankPages } from './url';

describe('isPrivateAddress', () => {
  it.each([
    '127.0.0.1',
    '10.1.2.3',
    '192.168.1.1',
    '169.254.169.254',
    '172.16.0.1',
    '192.0.2.1',
    '198.51.100.1',
    '203.0.113.1',
    '::1',
    'fe80::1',
    'fd00::1',
    'ff02::1',
    '2001:db8::1',
    '2002:0a00:0001::',
    '::ffff:10.0.0.1',
  ])('blocks %s', (address) => {
    expect(isPrivateAddress(address)).toBe(true);
  });

  it.each(['8.8.8.8', '1.1.1.1', '2606:4700::1111', '2002:0808:0808::'])('allows %s', (address) => {
    expect(isPrivateAddress(address)).toBe(false);
  });

  it('fails closed for a non-IP', () => {
    expect(isPrivateAddress('example.com')).toBe(true);
  });
});

describe('rankPages', () => {
  const base = 'https://acme.dev';

  it('orders home, pricing, features, docs, about', () => {
    const urls = [
      'https://acme.dev/about',
      'https://acme.dev/docs',
      'https://acme.dev/features',
      'https://acme.dev/pricing',
      'https://acme.dev/',
      'https://acme.dev/blog',
    ];
    expect(rankPages(urls, base, 5)).toEqual([
      'https://acme.dev/',
      'https://acme.dev/pricing',
      'https://acme.dev/features',
      'https://acme.dev/docs',
      'https://acme.dev/about',
    ]);
  });

  it('drops other hosts, assets and duplicates', () => {
    const urls = [
      'https://evil.com/',
      'https://acme.dev/logo.png',
      'https://user:pass@acme.dev/pricing',
      'https://acme.dev/pricing',
      'https://acme.dev/pricing#plans',
    ];
    expect(rankPages(urls, base)).toEqual(['https://acme.dev/pricing']);
  });
});
