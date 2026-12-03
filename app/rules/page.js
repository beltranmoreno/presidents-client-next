import Link from "next/link";

export const metadata = { title: "Rules · Presidents" };

const Section = ({ title, children }) => (
  <section className="mb-6">
    <h2 className="text-xl font-semibold mb-2">{title}</h2>
    <div className="space-y-2 text-gray-800">{children}</div>
  </section>
);

export default function Rules() {
  return (
    <div className="min-h-screen bg-gray-100 flex justify-center px-6 py-10">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-bold mb-6">How to play Presidents</h1>

        <Section title="Goal">
          <p>Get rid of all your cards first. The order players go out decides their title for the next round.</p>
        </Section>

        <Section title="Cards">
          <p>One 52-card deck is dealt out evenly (some players may get one extra card).</p>
          <p>Ranks from lowest to highest: 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A, 2. Suits don&apos;t matter.</p>
        </Section>

        <Section title="Playing a trick">
          <ul className="list-disc pl-6 space-y-1">
            <li>The leader plays a single, pair, triple or four of a kind of one rank. The leader can&apos;t pass.</li>
            <li>Going clockwise, each player must play the <b>same number of cards</b> at the <b>same or a higher rank</b>, or pass.</li>
            <li>Playing the <b>same rank</b> as the last play skips the next player.</li>
            <li>Once you pass, you sit out until the trick ends.</li>
            <li>When everyone else has passed (or been skipped), the last player to play wins the trick and leads the next one. If that player has already gone out, the next player clockwise leads.</li>
          </ul>
        </Section>

        <Section title="The 2 of Hearts">
          <p>Played on its own, the 2♥ beats anything, even a pair, triple or four of a kind. It clears the trick immediately, and the player who played it leads next.</p>
        </Section>

        <Section title="Titles">
          <p>First out is the <b>President</b>, second the <b>Vice President</b>, second-to-last the <b>Vice Scum</b> and last the <b>Scum</b>. Everyone else is Neutral. With 2 players there&apos;s only President and Scum; with 3, the middle player is Neutral.</p>
        </Section>

        <Section title="Leading and card exchange">
          <ul className="list-disc pl-6 space-y-1">
            <li>Round 1: whoever holds the 3♣ leads.</li>
            <li>Later rounds: the Scum leads.</li>
            <li>Before play, the Scum automatically gives their 2 best cards to the President, and the President gives 2 cards back. With 4 or more players, the Vice Scum gives their best card to the Vice President, who gives 1 card back.</li>
            <li>By default the President and Vice President give back their lowest cards automatically. With the &quot;President chooses&quot; house rule, they pick which cards to give.</li>
          </ul>
        </Section>

        <Section title="Turn timer">
          <p>If your time runs out you automatically pass, or play your lowest card if you were leading.</p>
        </Section>

        <Section title="House rules (chosen when creating a game)">
          <ul className="list-disc pl-6 space-y-1">
            <li><b>Re-enter after passing</b> (off by default): passing only skips your turn, so you can play again later in the trick.</li>
            <li><b>Matching skips</b> (on by default): when off, you must play strictly higher and there are no skips.</li>
            <li><b>Card exchange</b> (on by default).</li>
            <li><b>President chooses cards to give back</b> (off by default): the President and Vice President pick the cards they return instead of giving their lowest automatically. If time runs out, the lowest cards are given.</li>
            <li><b>2♥ clears</b> (on by default): when off, the 2♥ is just a normal 2.</li>
            <li><b>Turn timer</b>: 15, 30 or 60 seconds, or no timer.</li>
          </ul>
        </Section>

        <Link href="/" className="text-blue-600 underline">Back to home</Link>
      </div>
    </div>
  );
}
