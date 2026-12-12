// A link typed into the admin is only rendered as an https URL or a path on
// this site: never javascript:, data: or a protocol-relative URL.
export const isSafeHref = (v: string) => /^https:\/\/[^\s]+$/i.test(v) || /^\/(?!\/)[^\s]*$/.test(v)
