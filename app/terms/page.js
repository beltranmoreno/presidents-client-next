import React from "react";
import Link from "next/link";
import LegalPage, { Contact, List, Section } from "@/components/legal/LegalPage";

export const metadata = { title: "Terms of Service · Presidents" };

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms are the agreement between you and us, the people who run Presidents, when you play the game or create an account. By creating an account you agree to them; by playing as a guest you agree to them too."
    >
      <Section title="The game">
        <p>Presidents is a free online card game you can play with friends and computer players. We may add, change or remove features, and the game may sometimes be unavailable, for example during updates. Games in progress can be lost if the server restarts.</p>
      </Section>

      <Section title="Your account">
        <List>
          <li>Give accurate information when you sign up, and keep your password to yourself. You&apos;re responsible for what happens under your account.</li>
          <li>One account per person. Don&apos;t share or sell accounts.</li>
          <li>Guest accounts live in one browser. If you clear its storage, that guest and its history are gone; create an account to keep them.</li>
          <li>You must be at least 13 years old, or older if your country requires it, to create an account.</li>
        </List>
      </Section>

      <Section title="Play fair, be decent">
        <p>Don&apos;t:</p>
        <List>
          <li>pick usernames or nicknames that are offensive, hateful, sexual, or that impersonate someone else;</li>
          <li>harass other players, including spamming friend requests or game invites;</li>
          <li>cheat: use bots or scripts to play for you, exploit bugs, or manipulate stats and results;</li>
          <li>try to break, overload or get unauthorized access to the game, its servers or other players&apos; accounts.</li>
        </List>
        <p>If you find a bug that affects security, please tell us at <Contact /> instead of using it.</p>
      </Section>

      <Section title="What you share">
        <p>You keep ownership of the names you choose. You let us store and show them to other players as part of running the game (at the table, in friends lists and stats).</p>
      </Section>

      <Section title="Ending things">
        <p>You can stop playing any time and delete your account from your <Link href="/profile" className="font-medium text-primary-text hover:underline">profile page</Link>. We may rename, suspend or delete accounts that break these terms, and we may shut the game down; if we do, we&apos;ll try to give notice in the game.</p>
      </Section>

      <Section title="No warranties">
        <p>The game is provided &ldquo;as is&rdquo; and free of charge. We do our best, but we don&apos;t promise it will always be available, error-free, or that stats will never be lost.</p>
      </Section>

      <Section title="Limitation of liability">
        <p>To the extent the law allows, we aren&apos;t liable for indirect or consequential losses, or for lost data, arising from your use of the game. Nothing in these terms limits rights you have under consumer law that can&apos;t be waived.</p>
      </Section>

      <Section title="Changes">
        <p>We may update these terms. We&apos;ll change the date at the top, and for significant changes we&apos;ll let you know in the game and ask you to accept them again. If you keep playing after a change, the new terms apply.</p>
      </Section>

      <Section title="Contact">
        <p>Questions about these terms: <Contact />. How we handle your data is explained in the <Link href="/privacy" className="font-medium text-primary-text hover:underline">Privacy Policy</Link>.</p>
      </Section>
    </LegalPage>
  );
}
