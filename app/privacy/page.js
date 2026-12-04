import React from "react";
import Link from "next/link";
import LegalPage, { Contact, List, Section } from "@/components/legal/LegalPage";

export const metadata = { title: "Privacy Policy · Presidents" };

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="Presidents is a free online card game. This policy explains what we collect when you play, why, who can see it, and what you can ask us to do with it. We keep it to what the game needs."
    >
      <Section title="What we collect">
        <p><b className="text-fg">When you play as a guest.</b> We create a guest account with a random ID and a name like &ldquo;Guest 1234&rdquo;, so your rounds count from the first game. Nothing you type identifies you unless you choose to.</p>
        <p><b className="text-fg">When you create an account.</b></p>
        <List>
          <li>Your username, email address and password. We never store your password itself, only a secure one-way hash of it.</li>
          <li>If you sign in with Google: your name, email address, profile picture link and Google account ID, as shared by Google. We never see your Google password.</li>
          <li>When you accepted these terms and this policy.</li>
        </List>
        <p><b className="text-fg">When you play.</b> The nicknames you use at tables, the games you join, and for each finished round your position, title (President, Scum…), points, the experience points (XP) you earned and the date. Your level is worked out from your XP.</p>
        <p><b className="text-fg">Friends.</b> Friend requests you send and receive, your friends list, and whether you&apos;re online right now (shown only to your friends).</p>
        <p><b className="text-fg">Technical data.</b> With each sign-in session we store your IP address and browser type, and our servers keep short-lived logs of requests. We use these to keep your account secure and to fix problems.</p>
      </Section>

      <Section title="What's stored in your browser">
        <p>We keep your sign-in token in your browser&apos;s local storage so you stay signed in, and the game you&apos;re in right now in its session storage so you can rejoin after a refresh. Signing in with Google sets short-lived cookies on our server, used only to complete that sign-in. We don&apos;t use advertising or tracking cookies, and we don&apos;t use third-party analytics.</p>
      </Section>

      <Section title="How we use it">
        <List>
          <li>To run games, keep your seat when you reconnect, and show results.</li>
          <li>To keep your stats and show them to you and your friends.</li>
          <li>To let friends find you by username, see when you&apos;re online and invite you to games.</li>
          <li>To sign you in, reset your password by email, and protect accounts from abuse.</li>
        </List>
        <p>We don&apos;t sell your data, and we don&apos;t use it to build advertising profiles. If we ever add ads or anything else that changes this, we&apos;ll update this policy first and ask for your consent where the law requires it.</p>
      </Section>

      <Section title="Who can see what">
        <List>
          <li><b className="text-fg">Players at your table</b> see your nickname, cards played, titles and results for that game.</li>
          <li><b className="text-fg">Other signed-in players</b> can look up your username and see your stats, level and XP, including on the public leaderboards. Guest accounts never appear on leaderboards.</li>
          <li><b className="text-fg">Your friends</b> also see when you&apos;re online and can invite you to games.</li>
          <li>Your email address is never shown to other players.</li>
        </List>
      </Section>

      <Section title="Services we rely on">
        <p>These companies process data for us, only to provide their service:</p>
        <List>
          <li><b className="text-fg">Railway</b> hosts our game server and database.</li>
          <li><b className="text-fg">Vercel</b> hosts this website.</li>
          <li><b className="text-fg">Google</b>, if you choose to sign in with Google.</li>
          <li><b className="text-fg">Resend</b> sends our emails, such as password resets.</li>
        </List>
        <p>Their servers may be outside your country, including in the United States.</p>
      </Section>

      <Section title="How long we keep it">
        <p>We keep your account, stats and friends until you delete your account; then they&apos;re deleted right away (copies in our database backups disappear as those backups expire). Sign-in sessions expire after 90 days without use. Guest accounts are tied to one browser; if you clear its storage, that guest&apos;s history can&apos;t be recovered, and we may delete guest accounts that haven&apos;t been used for a long time. Password reset links expire after one hour.</p>
      </Section>

      <Section title="Your choices and rights">
        <p>You can delete your account at any time from your <Link href="/profile" className="font-medium text-primary-text hover:underline">profile page</Link> (&ldquo;Delete account&rdquo;). That immediately and permanently deletes your account, your stats and rounds, your friends and friend requests, and your sign-in methods. You can also ask us to show you the data we hold about you, correct it or export it: email <Contact /> from the address on your account and we&apos;ll respond within 30 days. Depending on where you live (for example in the EU, the UK or California) you may have further rights, including complaining to your local data protection authority.</p>
      </Section>

      <Section title="Security">
        <p>Passwords are hashed, connections are encrypted, and sign-in tokens can be revoked: resetting your password signs you out everywhere. No system is perfectly secure, so please use a password you don&apos;t use elsewhere.</p>
      </Section>

      <Section title="Children">
        <p>Presidents isn&apos;t aimed at children under 13, and we don&apos;t knowingly collect their personal information. If you think a child has created an account, contact us and we&apos;ll delete it.</p>
      </Section>

      <Section title="Changes">
        <p>If we change this policy we&apos;ll update the date at the top. For significant changes we&apos;ll let you know in the game and, where needed, ask you to accept again.</p>
      </Section>

      <Section title="Contact">
        <p>Questions about your privacy: <Contact />. See also our <Link href="/terms" className="font-medium text-primary-text hover:underline">Terms of Service</Link>.</p>
      </Section>
    </LegalPage>
  );
}
