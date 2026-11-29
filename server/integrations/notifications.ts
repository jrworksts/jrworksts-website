export type OperationalNotification = { title: string; content: string };

/**
 * Local operational adapter. OPERATIONAL_NOTIFICATIONS=disabled suppresses output;
 * the default is log. No SMTP, webhook, platform service, or recipient is used.
 * Content is deliberately not logged: it can contain sensitive provider errors.
 * The boolean means accepted locally, never delivered to a person.
 */
export async function notifyOperationalEvent(event: OperationalNotification): Promise<boolean> {
  if ((process.env.OPERATIONAL_NOTIFICATIONS ?? "log").trim().toLowerCase() === "disabled") return false;
  const title = event.title.replace(/[\r\n]/g, " ").slice(0, 240);
  console.warn("[operations]", title);
  return true;
}
