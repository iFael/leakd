/** Um e-mail do Leakd: sempre o mesmo formato dos e-mails de login, com uma única ação. */
export interface EmailContent {
  /** A frase que aparece na caixa de entrada, ao lado do assunto. */
  readonly preview: string;
  readonly title: string;
  readonly paragraphs: readonly string[];
  /** Itens curtos (ex.: os problemas novos), mostrados em lista. */
  readonly items?: readonly string[];
  readonly button: { readonly label: string; readonly url: string };
  readonly footnote: string;
}

export interface RenderedEmail {
  readonly html: string;
  readonly text: string;
}

const FONT = "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const LOGO =
  "https://pqcpxarixehweaznjssb.supabase.co/storage/v1/object/public/marca/leakd-logo-2.png";

/** Todo texto que entra no e-mail passa por aqui: nome de app e de pessoa vêm de quem usa o Leakd. */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function paragraph(content: string, style: string): string {
  return `<p style="margin:0 0 8px 0;font-family:${FONT};${style}">${escapeHtml(content)}</p>`;
}

function itemList(items: readonly string[]): string {
  const rows = items
    .map((item) => `<li style="margin:0 0 4px 0;">${escapeHtml(item)}</li>`)
    .join("");
  return `<ul style="margin:8px 0 0 0;padding:0 0 0 18px;text-align:left;font-family:${FONT};font-size:14px;line-height:20px;color:#c9d2e0;">${rows}</ul>`;
}

function button({ label, url }: EmailContent["button"]): string {
  return `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:16px auto 0 auto;"><tr><td style="border-radius:10px;background:#2ee6ff;"><a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 24px;font-family:${FONT};font-size:14px;font-weight:700;color:#04121c;text-decoration:none;border-radius:10px;">${escapeHtml(label)}</a></td></tr></table>`;
}

function card(content: EmailContent): string {
  return [
    `<h1 style="margin:0 0 8px 0;font-family:${FONT};font-size:20px;line-height:26px;font-weight:700;color:#f2f6fb;">${escapeHtml(content.title)}</h1>`,
    ...content.paragraphs.map((text) =>
      paragraph(text, "font-size:14px;line-height:20px;color:#c9d2e0;"),
    ),
    content.items === undefined || content.items.length === 0 ? "" : itemList(content.items),
    button(content.button),
    `<p style="margin:16px 0 0 0;padding-top:12px;border-top:1px solid #263044;font-family:${FONT};font-size:12px;line-height:16px;color:#9aa6ba;">${escapeHtml(content.footnote)}</p>`,
  ].join("");
}

function html(content: EmailContent): string {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${escapeHtml(content.title)}</title></head><body style="margin:0;padding:0;background:#0a0e17;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(content.preview)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0e17;"><tr><td align="center" style="padding:16px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;"><tr><td align="center" style="padding:0 0 12px 0;"><img src="${LOGO}" width="96" height="49" alt="Leakd" style="display:block;margin:0 auto;border:0;outline:none;width:96px;height:auto;"></td></tr><tr><td align="center" style="background:#111726;border:1px solid #263044;border-radius:12px;padding:24px 24px;text-align:center;">${card(content)}</td></tr><tr><td align="center" style="padding:12px 4px 0 4px;text-align:center;font-family:${FONT};font-size:12px;line-height:18px;color:#6b778c;">Leakd · <a href="https://leakd.com.br" style="color:#9aa6ba;text-decoration:none;">leakd.com.br</a> · <a href="mailto:suporte@leakd.com.br" style="color:#9aa6ba;text-decoration:none;">suporte@leakd.com.br</a><br>O Leakd nunca pede sua senha por e-mail.</td></tr></table></td></tr></table></body></html>`;
}

function text(content: EmailContent): string {
  const items = (content.items ?? []).map((item) => `- ${item}`);
  return [
    content.title,
    "",
    ...content.paragraphs,
    ...(items.length > 0 ? ["", ...items] : []),
    "",
    `${content.button.label}: ${content.button.url}`,
    "",
    content.footnote,
    "",
    "Leakd · leakd.com.br · suporte@leakd.com.br",
    "O Leakd nunca pede sua senha por e-mail.",
  ].join("\n");
}

export function renderEmail(content: EmailContent): RenderedEmail {
  return { html: html(content), text: text(content) };
}
