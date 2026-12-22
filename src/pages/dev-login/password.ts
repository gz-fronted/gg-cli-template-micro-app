export const toBase64 = (value: string): string => {
  const utf8Bytes = new TextEncoder().encode(value);
  let binary = '';

  utf8Bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return window.btoa(binary);
};

export const softdog = (value: string, sign = 1): string => {
  if (!value) {
    return '';
  }

  let result = '';
  for (let index = 0; index < value.length; index += 1) {
    result += String.fromCharCode(value.charCodeAt(index) + sign * 2);
  }

  return result;
};

export const encodePassword = (password: string): string => {
  if (!password) {
    return '';
  }

  return softdog(toBase64(password), 1);
};
