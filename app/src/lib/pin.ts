/** PINs people try first: 000000, 121212, 123123, 123456, 987654 */
export const easyPin = (p: string) => /^(\d{1,3})\1+$/.test(p) || '01234567890'.includes(p) || '09876543210'.includes(p)
