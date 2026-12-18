"use client"

import * as stylex from "@stylexjs/stylex"

/** The QR code and the typed key for an authenticator app. */
export function TotpSetup({ qr, secret }: { qr: string; secret: string }) {
  return (
    <div {...stylex.props(styles.wrap)}>
      {/* Our own server's SVG, made by the qrcode package from the otpauth link. */}
      <div {...stylex.props(styles.qr)} role="img" aria-label="QR code for your authenticator app" dangerouslySetInnerHTML={{ __html: qr }} />
      <div {...stylex.props(styles.text)}>
        <p {...stylex.props(styles.step)}>Scan this with an authenticator app (Google Authenticator, 1Password, Authy, or your phone's own passwords app).</p>
        <p {...stylex.props(styles.step)}>Can't scan? Type this key:</p>
        <code {...stylex.props(styles.key)}>{secret}</code>
      </div>
    </div>
  )
}

const styles = stylex.create({
  wrap: { display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" },
  // The code stays black on white in both themes, so every camera reads it.
  qr: { width: 148, height: 148, flexShrink: 0, padding: 8, borderRadius: 12, backgroundColor: "#ffffff", lineHeight: 0 },
  text: { display: "flex", flexDirection: "column", gap: 8, flex: "1 1 200px", minWidth: 0 },
  step: { margin: 0, fontSize: 14, lineHeight: "20px", color: "var(--k-muted)" },
  key: { fontFamily: "var(--font-geist-mono), ui-monospace, monospace", fontSize: 13, lineHeight: "20px", overflowWrap: "anywhere", userSelect: "all" },
})
