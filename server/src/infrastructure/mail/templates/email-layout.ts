/**
 * Plantilla base de correo DevTap: tablas + estilos en línea (Gmail, Outlook, Apple Mail),
 * claro por defecto y variante oscura con prefers-color-scheme.
 */
const FONT = "'Plus Jakarta Sans','Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono',SFMono-Regular,Menlo,Consolas,monospace";

export const MAIL_COLORS = {
  bg: '#F3F4F7',
  card: '#FFFFFF',
  border: '#E1E4EB',
  ink: '#12151C',
  muted: '#5B6474',
  cta: '#FFC93C',
  brand: '#2F6BEA',
  codeBg: '#12151C',
  codeInk: '#FFD666',
} as const;

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

export interface LayoutInput {
  title: string;
  preheader: string;
  bodyHtml: string;
  appBaseUrl: string;
}

const DARK_CSS = `
  body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;}
  @media (max-width:620px){.dt-container{width:100%!important}.dt-pad{padding-left:22px!important;padding-right:22px!important}.dt-title{font-size:24px!important;line-height:30px!important}.dt-code{font-size:30px!important;letter-spacing:8px!important}}
  @media (prefers-color-scheme:dark){
    .dt-bg{background:#0F1115!important}
    .dt-card{background:#171A20!important;border-color:#2A2F38!important}
    .dt-card p,.dt-card h1,.dt-brand{color:#F2F4F8!important}
    .dt-muted,.dt-foot p,.dt-foot a{color:#9BA3B1!important}
    .dt-rule{border-color:#2A2F38!important}
    .dt-link{color:#8FB4FF!important}
  }`;

function brandRow(): string {
  return `<tr><td class="dt-pad" style="padding:0 8px 20px 8px;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td width="44" height="44" bgcolor="${MAIL_COLORS.codeBg}" align="center" valign="middle" style="width:44px;height:44px;background:${MAIL_COLORS.codeBg};border-radius:14px;">
      <span style="font-family:${MONO};font-size:17px;line-height:44px;font-weight:700;color:${MAIL_COLORS.cta};">&lt;/&gt;</span>
    </td>
    <td class="dt-brand" style="padding-left:12px;font-family:${FONT};font-size:22px;font-weight:800;letter-spacing:-0.4px;color:${MAIL_COLORS.ink};">devtap<span style="color:${MAIL_COLORS.cta};">.</span></td>
  </tr></table>
</td></tr>`;
}

function footer(appBaseUrl: string): string {
  const host = escapeHtml(appBaseUrl.replace(/^https?:\/\//, ''));
  return `<tr><td class="dt-foot" align="center" style="padding:22px 16px 0 16px;">
  <p style="margin:0 0 8px 0;font-family:${FONT};font-size:13px;line-height:20px;color:${MAIL_COLORS.muted};">Correo automático de DevTap; por favor no respondas a este mensaje.</p>
  <p style="margin:0;font-family:${FONT};font-size:13px;line-height:20px;color:${MAIL_COLORS.muted};"><a href="${escapeHtml(appBaseUrl)}" style="color:${MAIL_COLORS.muted};">${host}</a> · © ${new Date().getFullYear()} DevTap</p>
</td></tr>`;
}

export function renderLayout({ title, preheader, bodyHtml, appBaseUrl }: LayoutInput): string {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(title)}</title><style>${DARK_CSS}</style></head>
<body class="dt-bg" style="margin:0;padding:0;background:${MAIL_COLORS.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" class="dt-bg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${MAIL_COLORS.bg}" style="background:${MAIL_COLORS.bg};">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" class="dt-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
${brandRow()}
<tr><td class="dt-card dt-pad" bgcolor="${MAIL_COLORS.card}" style="background:${MAIL_COLORS.card};border:1px solid ${MAIL_COLORS.border};border-radius:28px;padding:36px 40px;">
<div style="width:56px;height:6px;border-radius:6px;background:${MAIL_COLORS.cta};margin:0 0 22px 0;"></div>
<h1 class="dt-title" style="margin:0 0 16px 0;font-family:${FONT};font-size:28px;line-height:34px;font-weight:800;letter-spacing:-0.5px;color:${MAIL_COLORS.ink};">${escapeHtml(title)}</h1>
${bodyHtml}
</td></tr>
${footer(appBaseUrl)}
</table></td></tr></table></body></html>`;
}

export function paragraph(text: string, muted = false): string {
  const color = muted ? MAIL_COLORS.muted : MAIL_COLORS.ink;
  return `<p class="${muted ? 'dt-muted' : ''}" style="margin:0 0 16px 0;font-family:${FONT};font-size:16px;line-height:25px;color:${color};">${text}</p>`;
}

/** Bloque del código OTP: oscuro tipo terminal en ambos temas para máxima legibilidad. */
export function codeBlock(code: string, caption: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 22px 0;"><tr>
<td align="center" bgcolor="${MAIL_COLORS.codeBg}" style="background:${MAIL_COLORS.codeBg};border-radius:20px;padding:22px 12px;">
<p style="margin:0 0 8px 0;font-family:${FONT};font-size:12px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:#9BA3B1;">${escapeHtml(caption)}</p>
<p class="dt-code" style="margin:0;font-family:${MONO};font-size:36px;line-height:44px;letter-spacing:12px;font-weight:700;color:${MAIL_COLORS.codeInk};">${escapeHtml(code)}</p>
</td></tr></table>`;
}

export function button(label: string, url: string): string {
  const href = escapeHtml(url);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px 0;"><tr>
<td bgcolor="${MAIL_COLORS.cta}" style="background:${MAIL_COLORS.cta};border-radius:999px;">
<a href="${href}" style="display:inline-block;padding:16px 34px;font-family:${FONT};font-size:16px;font-weight:800;color:${MAIL_COLORS.ink};text-decoration:none;border-radius:999px;">${escapeHtml(label)}</a>
</td></tr></table>
<p class="dt-muted" style="margin:0 0 6px 0;font-family:${FONT};font-size:13px;line-height:20px;color:${MAIL_COLORS.muted};">¿El botón no funciona? Copia y pega este enlace:</p>
<p style="margin:0 0 20px 0;font-family:${MONO};font-size:12px;line-height:18px;word-break:break-all;"><a class="dt-link" href="${href}" style="color:${MAIL_COLORS.brand};">${href}</a></p>`;
}

export function divider(): string {
  return `<hr class="dt-rule" style="border:0;border-top:1px solid ${MAIL_COLORS.border};margin:6px 0 18px 0;">`;
}
