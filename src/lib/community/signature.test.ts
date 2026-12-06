import { describe, expect, it } from 'vitest';
import { verifyMinecraftSignature, verifyRotatingMinecraftSignature } from './signature';

const timestamp = '1796400000';
const now = Number(timestamp) * 1000;
const signature = 'sha256=4a24ada04cb3e7685edcc66fe07511f29c431cb75c1481d2345510f400f6e79a';
describe('Minecraft HMAC and key rotation', () => {
  it('matches the Java test vector and rejects any altered body', async () => {
    expect(await verifyMinecraftSignature('test-key', timestamp, signature, '{}', now)).toBe(true);
    expect(await verifyMinecraftSignature('test-key', timestamp, signature, '{ }', now)).toBe(false);
  });
  it('rejects timestamps more than five minutes away', async () => {
    expect(await verifyMinecraftSignature('test-key', timestamp, signature, '{}', now + 300000)).toBe(true);
    expect(await verifyMinecraftSignature('test-key', timestamp, signature, '{}', now + 300001)).toBe(false);
  });
  it('rejects missing credentials and malformed signatures', async () => {
    expect(await verifyMinecraftSignature('test-key', null, signature, '{}', now)).toBe(false);
    expect(await verifyMinecraftSignature('test-key', timestamp, 'sha256=bad', '{}', now)).toBe(false);
  });
  it('accepts the previous key only before its explicit retirement deadline', async () => {
    expect(await verifyRotatingMinecraftSignature('new-key', 'test-key', new Date(now + 1000).toISOString(), timestamp, signature, '{}', now)).toBe(true);
    expect(await verifyRotatingMinecraftSignature('new-key', 'test-key', new Date(now).toISOString(), timestamp, signature, '{}', now)).toBe(false);
    expect(await verifyRotatingMinecraftSignature('new-key', 'test-key', undefined, timestamp, signature, '{}', now)).toBe(false);
  });
});