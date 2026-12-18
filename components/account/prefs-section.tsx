"use client"

import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"

import { toast } from "@/components/toast"
import { type Prefs } from "@/lib/account"
import { turnOffNotifications, turnOnNotifications, useNotifyState } from "@/lib/notify"
import { play, setSoundPrefs, useSoundPrefs, type SoundPrefs } from "@/lib/sound"
import { setThemeChoice, useThemeChoice, type ThemeChoice } from "@/lib/theme"
import { Methods } from "./form"
import { Row, Section, Switch } from "./settings-ui"

const savePrefs = (p: Prefs) =>
  fetch("/api/me/prefs", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) }).catch(() => {})

export function PrefsSection() {
  const theme = useThemeChoice()
  const sound = useSoundPrefs()
  const notify = useNotifyState()

  const setSound = (p: Partial<SoundPrefs>) => {
    setSoundPrefs(p)
    savePrefs(p)
  }

  const setNotify = async (on: boolean) => {
    if (!on) {
      await turnOffNotifications()
      savePrefs({ notifications: false })
      return toast("Notifications off")
    }
    const s = await turnOnNotifications().catch(() => "default" as const)
    if (s === "on") {
      savePrefs({ notifications: true })
      play("chime")
      toast("Notifications on")
    } else if (s === "denied") toast("Notifications are blocked for Kaaru. Allow them in your browser's site settings, then try again.", "error")
  }

  const notifyHint =
    notify === "unsupported"
      ? "This browser can't show notifications. On iPhone, add Kaaru to your Home Screen first."
      : notify === "denied"
        ? "Blocked in your browser. Allow notifications for this site in its settings."
        : "A note when new components or updates land, on this device."

  return (
    <Section id="preferences" title="Preferences" subtitle="How Kaaru looks and sounds. Saved to your account, so they follow you to any device.">
      <Row
        title="Theme"
        value="Device default follows your system's light or dark setting."
        actions={
          <Methods<ThemeChoice>
            label="Theme"
            value={theme}
            onChange={(t) => setThemeChoice(t)}
            options={[
              { id: "light", label: "Light", icon: Sun03Icon },
              { id: "dark", label: "Dark", icon: Moon02Icon },
              { id: "system", label: "Device default", icon: ComputerIcon },
            ]}
          />
        }
      />
      <Switch label="Sounds" hint="Kaaru's quiet interface sounds, all of them." checked={sound.sounds} onChange={(v) => setSound({ sounds: v })} />
      <Switch label="Click sounds" hint="A different soft tick for buttons, links, switches and pills." checked={sound.sounds && sound.clickSounds} disabled={!sound.sounds} onChange={(v) => setSound({ clickSounds: v })} />
      <Switch label="Notification sound" hint="A chime when an update arrives while Kaaru is open." checked={sound.sounds && sound.notifySound} disabled={!sound.sounds} onChange={(v) => setSound({ notifySound: v })} />
      <Switch label="Browser notifications" hint={notifyHint} checked={notify === "on"} disabled={notify === null || notify === "unsupported" || notify === "denied"} onChange={setNotify} />
    </Section>
  )
}
