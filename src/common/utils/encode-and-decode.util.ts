export function decodeString(data: string) {
  return Buffer.from(data, 'base64').toString('utf8');
}

export function encodeString(data: string) {
  return Buffer.from(data).toString('base64');
}
