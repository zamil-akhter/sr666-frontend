/**
 * Formats a phone number with its country code separated by a hyphen (e.g. "+91-9876543210").
 */
export function formatPhone(
  countryCode?: string,
  phoneNumber?: string,
): string {
  const number = phoneNumber?.trim()
  if (!number) return ''
  const code = countryCode?.trim()
  return code ? `${code}-${number}` : number
}
