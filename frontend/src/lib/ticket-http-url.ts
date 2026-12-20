export const TICKET_HTTP_URL_HINT =
  "Paste an http(s) link to the clip or screenshots (YouTube, Medal, Streamable), or attach the file after you submit the ticket."

export const TICKET_HTTP_URL_ERROR =
  "Enter an http or https link. Upload the clip to YouTube, Medal, or Streamable, or attach the file to the ticket."

export function isTicketHttpUrl(value: unknown): boolean {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (!trimmed || /\s/.test(trimmed)) return false
  if (!/^https?:\/\//i.test(trimmed)) return false
  try {
    const parsed = new URL(trimmed)
    return (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.hostname !== ""
  } catch {
    return false
  }
}

export function isTicketUrlField(field: { type?: unknown; key?: unknown }): boolean {
  const type = String(field.type ?? "").toLowerCase()
  const key = String(field.key ?? "").toLowerCase()
  if (type === "url") return true
  return key === "evidence_link" || key.includes("evidence")
}

export function ticketUrlFieldHint(field: {
  type?: unknown
  key?: unknown
  options?: { description?: unknown } | null
}): string | null {
  const description = field.options?.description
  if (typeof description === "string" && description.trim() !== "") {
    return description
  }
  return isTicketUrlField(field) ? TICKET_HTTP_URL_HINT : null
}
