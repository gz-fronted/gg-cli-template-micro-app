import { describe, expect, it } from 'vitest';
import { encodePassword, softdog, toBase64 } from './password';

describe('dev-login password encoding', () => {
  it('空字符串直接返回空串', () => {
    expect(softdog('')).toBe('');
    expect(encodePassword('')).toBe('');
  });

  it('与主应用一致：先 UTF-8 Base64 再字符码加 2', () => {
    const raw = 'Pass123!@#';
    const base64 = toBase64(raw);
    expect(base64).toBe(window.btoa(raw));

    const encoded = encodePassword(raw);
    expect(encoded).toBe(softdog(base64, 1));
    expect(softdog(encoded, -1)).toBe(base64);
  });

  it('支持非 ASCII 字符编码', () => {
    const encoded = encodePassword('密码123');
    expect(encoded.length).toBeGreaterThan(0);
    expect(softdog(encoded, -1)).toBe(toBase64('密码123'));
  });
});
