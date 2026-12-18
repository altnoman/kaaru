import type { Metadata } from "next"

import { A, LegalPage, LegalSection, P, Points } from "@/components/legal"

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for using Kaaru, its components, accounts and MCP server.",
  alternates: { canonical: "/terms-of-services" },
}

export default function TermsOfService() {
  return (
    <LegalPage title="Terms of service" updated="December 18, 2026">
      <LegalSection title="The short version">
        <Points
          items={[
            "Kaaru is free. Browse it, search it, and use its components in personal and commercial work under the Apache 2.0 license.",
            "An account is optional. If you make one, keep your sign-in methods safe and don't misuse the service.",
            "Kaaru comes as it is, with no guarantees. Check what you add to your own projects.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Agreeing to these terms">
        <P>
          By using kaaru.rakibulism.space, its MCP server, its registry or the kaaru command line tool, you agree to these terms and to the{" "}
          <A href="/privacy-policy">privacy policy</A>. If you don&apos;t agree, please don&apos;t use Kaaru.
        </P>
      </LegalSection>

      <LegalSection title="The components">
        <P>
          Kaaru&apos;s components and code are published under the{" "}
          <A href="https://github.com/rakibulism/kaaru/blob/main/LICENSE">Apache License 2.0</A>. You can copy, change and ship them in your own
          projects, paid ones included, as that license allows. The license, not these terms, decides what you may do with the code. Names,
          numbers and people shown in component previews are made-up samples.
        </P>
      </LegalSection>

      <LegalSection title="Your account">
        <Points
          items={[
            "You need to be at least 13 to make an account.",
            "Use your own name and one account per person. Don't sign up as someone else.",
            "You're responsible for your sign-in methods: your password, devices with fingerprint or face sign-in, your authenticator app and any linked accounts. Keep at least two, so losing one doesn't lock you out.",
            "Accounts can't be shared or sold.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Fair use">
        <P>Don&apos;t use Kaaru to:</P>
        <Points
          items={[
            "Break into accounts, guess passwords, or get around sign-in limits and other protections.",
            "Overload the site, the registry or the MCP server, for example with automated requests far beyond normal use. Agents and tools are welcome at a reasonable pace.",
            "Put offensive, misleading or unlawful content in your name, username or public profile, or pose as another person or brand.",
            "Break any law or anyone else's rights.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Requests and submissions">
        <P>
          Requests and new components go through Kaaru&apos;s <A href="https://github.com/rakibulism/kaaru">GitHub repository</A>, under
          GitHub&apos;s own terms. Anything you submit there is shared under the Apache License 2.0, as the license explains, and must be yours to
          share. If you make your profile public, your requests and submissions show on it.
        </P>
      </LegalSection>

      <LegalSection title="Signing in with other services">
        <P>
          When you sign in with Google, GitHub, Microsoft, LinkedIn, Facebook, X, Discord or GitLab, that service&apos;s own terms apply on its
          side. Kaaru isn&apos;t responsible for those services or for losing access to them.
        </P>
      </LegalSection>

      <LegalSection title="Changes to Kaaru">
        <P>
          Kaaru is free and keeps changing. Components, looks, features and the service itself can be added, changed or removed at any time.
          Copies you already added to your projects stay yours.
        </P>
      </LegalSection>

      <LegalSection title="No warranty">
        <P>
          Kaaru, its components and its services are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without warranties of any
          kind, including that they will work without errors, meet your needs or be available at any given time. You&apos;re responsible for
          checking, testing and securing what you build with them.
        </P>
      </LegalSection>

      <LegalSection title="Limits of liability">
        <P>
          As far as the law allows, Kaaru and the people who make it aren&apos;t liable for any indirect, incidental or consequential loss, or
          for lost data, profits or business, that comes from using or not being able to use Kaaru. Kaaru is free, and any liability is limited
          to the amount you paid to use it, which is zero.
        </P>
      </LegalSection>

      <LegalSection title="Ending your use">
        <P>
          You can stop using Kaaru and delete your account at any time from <A href="/account">Account</A>. Accounts that break these terms may
          be suspended or removed.
        </P>
      </LegalSection>

      <LegalSection title="Changes and questions">
        <P>
          If these terms change, the date at the top changes with them, and anything that matters is noted in the changelog. Using Kaaru after a
          change means you accept it. For questions, email <A href="mailto:kaaru@rakibulism.space">kaaru@rakibulism.space</A>.
        </P>
      </LegalSection>
    </LegalPage>
  )
}
