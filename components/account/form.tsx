"use client"

import { forwardRef, useId, useMemo, useState, type InputHTMLAttributes, type ReactNode } from "react"
import Link from "next/link"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { AlertCircleIcon, ArrowDown01Icon, ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons"
import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js"

import { Listbox } from "@/components/listbox"

const PHONE = "@media (max-width: 639px)"

/** The narrow centered column the sign-in, sign-up and reset pages sit in. */
export function AuthFrame({ art, title, subtitle, children, foot }: { art?: ReactNode; title: string; subtitle?: ReactNode; children: ReactNode; foot?: ReactNode }) {
  return (
    <div {...stylex.props(styles.frame)}>
      {art ? <div {...stylex.props(styles.art)}>{art}</div> : null}
      <h1 {...stylex.props(styles.title)}>{title}</h1>
      {subtitle ? <p {...stylex.props(styles.subtitle)}>{subtitle}</p> : null}
      <div {...stylex.props(styles.body)}>{children}</div>
      {foot ? <p {...stylex.props(styles.foot)}>{foot}</p> : null}
    </div>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | null; hint?: ReactNode; side?: ReactNode }

/** A labeled text field; its error sits under it and is read out with it. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field({ label, error, hint, side, type, ...rest }, ref) {
  const id = useId()
  const [shown, setShown] = useState(false)
  const password = type === "password"
  return (
    <div {...stylex.props(styles.field)}>
      <div {...stylex.props(styles.labelRow)}>
        <label htmlFor={id} {...stylex.props(styles.label)}>
          {label}
        </label>
        {side}
      </div>
      <div {...stylex.props(styles.inputWrap)}>
        <input
          ref={ref}
          id={id}
          type={password && shown ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined}
          {...rest}
          {...stylex.props(styles.input, password && styles.inputWithEye, !!error && styles.inputError)}
        />
        {password ? (
          <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} data-sound="toggle" {...stylex.props(styles.eye)}>
            <HugeiconsIcon icon={shown ? ViewOffSlashIcon : ViewIcon} size={18} strokeWidth={1.6} />
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-e`} role="alert" {...stylex.props(styles.error)}>
          <HugeiconsIcon icon={AlertCircleIcon} size={14} strokeWidth={1.8} />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-h`} {...stylex.props(styles.hint)}>
          {hint}
        </p>
      ) : null}
    </div>
  )
})

/** Primary is the ink pill; quiet is the soft fill. */
export function Button({
  kind = "primary",
  icon,
  busy,
  children,
  full = true,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "quiet"; icon?: IconSvgElement; busy?: boolean; full?: boolean }) {
  return (
    <button {...rest} aria-busy={busy || undefined} disabled={rest.disabled || busy} {...stylex.props(styles.button, kind === "primary" ? styles.primary : styles.quiet, full && styles.full)}>
      {icon ? <HugeiconsIcon icon={icon} size={18} strokeWidth={1.6} /> : null}
      <span>{busy ? "One moment…" : children}</span>
    </button>
  )
}

/** A row of pills to pick one way of doing something (sign in with…). */
export function Methods<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string; icon: IconSvgElement }[] }) {
  const pick = (i: number) => {
    const o = options[(i + options.length) % options.length]
    onChange(o.id)
    document.getElementById(`method-${o.id}`)?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} {...stylex.props(styles.methods)}>
      {options.map((o, i) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            id={`method-${o.id}`}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-sound="pill"
            onClick={() => onChange(o.id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") (e.preventDefault(), pick(i + 1))
              if (e.key === "ArrowLeft" || e.key === "ArrowUp") (e.preventDefault(), pick(i - 1))
            }}
            {...stylex.props(styles.method, on && styles.methodOn)}
          >
            <HugeiconsIcon icon={o.icon} size={16} strokeWidth={1.7} />
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** "or", between two ways of doing the same thing. */
export function Or({ children = "or" }: { children?: ReactNode }) {
  return (
    <div role="separator" {...stylex.props(styles.or)}>
      <span {...stylex.props(styles.orLine)} />
      <span>{children}</span>
      <span {...stylex.props(styles.orLine)} />
    </div>
  )
}

export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" {...stylex.props(styles.formError)}>
      <HugeiconsIcon icon={AlertCircleIcon} size={16} strokeWidth={1.8} />
      <span>{children}</span>
    </p>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p {...stylex.props(styles.note)}>{children}</p>
}

const flag = (cc: string) => String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0)))

/** The visitor's country from their browser language, for the phone field's first guess. */
export function guessCountry(): CountryCode {
  try {
    const region = new Intl.Locale(navigator.language).maximize().region
    if (region && (getCountries() as string[]).includes(region)) return region as CountryCode
  } catch {}
  return "US"
}

/** A phone number with its country picked from a searchable list (flag, name, calling code). */
export function PhoneField({
  country,
  onCountry,
  value,
  onChange,
  error,
  label = "Phone number",
}: {
  country: CountryCode
  onCountry: (c: CountryCode) => void
  value: string
  onChange: (v: string) => void
  error?: string | null
  label?: string
}) {
  const id = useId()
  const groups = useMemo(() => {
    const names = new Intl.DisplayNames(["en"], { type: "region" })
    const options = getCountries()
      .map((c) => ({ value: c, label: `${names.of(c) ?? c} +${getCountryCallingCode(c)}` }))
      .sort((a, b) => a.label.localeCompare(b.label))
    return [{ options }]
  }, [])
  return (
    <div {...stylex.props(styles.field)}>
      <label htmlFor={id} {...stylex.props(styles.label)}>
        {label}
      </label>
      <div {...stylex.props(styles.phoneRow)}>
        <Listbox label="Country" value={country} onChange={(v) => onCountry(v as CountryCode)} groups={groups} search="Search countries" triggerStyle={styles.country}>
          {() => (
            <>
              <span aria-hidden>{flag(country)}</span>
              <span>+{getCountryCallingCode(country)}</span>
              <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.8} />
            </>
          )}
        </Listbox>
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-e` : undefined}
          {...stylex.props(styles.input, styles.phoneInput, !!error && styles.inputError)}
        />
      </div>
      {error ? (
        <p id={`${id}-e`} role="alert" {...stylex.props(styles.error)}>
          <HugeiconsIcon icon={AlertCircleIcon} size={14} strokeWidth={1.8} />
          {error}
        </p>
      ) : null}
    </div>
  )
}

const focusRing = { outline: "2px solid var(--k-focus)", outlineOffset: 2 }

export const styles = stylex.create({
  frame: { display: "flex", flexDirection: "column", width: "100%", maxWidth: 420, marginInline: "auto", paddingTop: { default: 24, [PHONE]: 8 } },
  art: { display: "flex", marginBottom: 24 },
  title: { margin: 0, fontSize: { default: 32, [PHONE]: 28 }, lineHeight: "38px", fontWeight: 500, letterSpacing: "-0.02em", textWrap: "balance" },
  subtitle: { marginTop: 10, marginBottom: 0, fontSize: 15, lineHeight: "22px", color: "var(--k-muted)", textWrap: "pretty" },
  body: { display: "flex", flexDirection: "column", gap: 16, marginTop: 28 },
  foot: { marginTop: 28, marginBottom: 0, fontSize: 14, lineHeight: "21px", color: "var(--k-muted)" },
  linkSmall: { fontSize: 13, color: "var(--k-muted)" },
  link: { color: "var(--k-text)", textDecoration: "underline", textDecorationColor: "var(--k-line-strong)", textUnderlineOffset: 3 },
  field: { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 },
  labelRow: { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  label: { fontSize: 14, fontWeight: 500, lineHeight: "20px" },
  inputWrap: { position: "relative", display: "flex" },
  input: {
    width: "100%",
    minWidth: 0,
    height: 44,
    paddingInline: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: { default: "var(--k-line-strong)", ":focus": "var(--k-focus)" },
    borderRadius: 12,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 16,
    outline: "none",
    "::placeholder": { color: "var(--k-faint)" },
  },
  inputWithEye: { paddingRight: 44 },
  inputError: { borderColor: "var(--k-text)" },
  eye: {
    position: "absolute",
    right: 4,
    top: 4,
    width: 36,
    height: 36,
    display: "grid",
    placeItems: "center",
    padding: 0,
    borderWidth: 0,
    borderRadius: 8,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "var(--k-muted)",
    cursor: "pointer",
    ":focus-visible": focusRing,
  },
  error: { display: "flex", alignItems: "center", gap: 6, margin: 0, fontSize: 13, lineHeight: "18px", color: "var(--k-text)" },
  hint: { margin: 0, fontSize: 13, lineHeight: "18px", color: "var(--k-muted)" },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    paddingInline: 20,
    borderWidth: 0,
    borderRadius: 999,
    font: "inherit",
    fontSize: 15,
    fontWeight: 500,
    cursor: { default: "pointer", ":disabled": "default" },
    opacity: { default: 1, ":disabled": 0.6 },
    ":focus-visible": focusRing,
  },
  full: { width: "100%" },
  primary: { backgroundColor: "var(--k-text)", color: "var(--k-canvas)" },
  quiet: { backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" }, color: "var(--k-text)" },
  methods: { display: "flex", flexWrap: "wrap", gap: 6 },
  method: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 34,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "var(--k-muted)",
    font: "inherit",
    fontSize: 14,
    cursor: "pointer",
    ":focus-visible": focusRing,
  },
  methodOn: { backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" }, color: "var(--k-text)" },
  or: { display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: "var(--k-faint)" },
  orLine: { flex: 1, height: 1, backgroundColor: "var(--k-line)" },
  formError: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
    margin: 0,
    paddingBlock: 10,
    paddingInline: 12,
    borderRadius: 12,
    backgroundColor: "var(--k-fill)",
    fontSize: 14,
    lineHeight: "20px",
  },
  note: { margin: 0, fontSize: 14, lineHeight: "21px", color: "var(--k-muted)", textWrap: "pretty" },
  phoneRow: { display: "flex", gap: 8 },
  country: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
    height: 44,
    paddingInline: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 12,
    backgroundColor: { default: "var(--k-canvas)", ":hover": "var(--k-fill)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 15,
    cursor: "pointer",
    ":focus-visible": focusRing,
  },
  phoneInput: { flex: 1 },
})

/** An inline text link in ink, for the line under a form. */
export function TextLink({ href, children, small }: { href: string; children: ReactNode; small?: boolean }) {
  return (
    <Link href={href} data-sound="link" {...stylex.props(styles.link, small && styles.linkSmall)}>
      {children}
    </Link>
  )
}
