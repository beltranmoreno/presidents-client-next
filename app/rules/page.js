import Link from "next/link";
import Card from "@/components/cards/Card";
import PageShell from "@/components/ui/PageShell";
import Ladder from "@/components/ui/Ladder";
import { Panel } from "@/components/ui/controls";
import { Crown, House, Layers, LogOut, Shuffle, Timer, Trophy } from "lucide-react";

export const metadata = { title: "Rules · Presidents" };

const RANKS = ["3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King", "Ace", "2"];
const SUITS = ["Clubs", "Diamonds", "Spades", "Hearts"];

const Section = ({ icon, title, children }) => (
  <Panel>
    <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
      <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary-soft-fg">
        {icon}
      </span>
      {title}
    </h2>
    <div className="space-y-2 text-fg-muted leading-relaxed [&_b]:text-fg [&_b]:font-semibold">{children}</div>
  </Panel>
);

const List = ({ children }) => <ul className="list-disc space-y-1.5 pl-5 marker:text-fg-subtle">{children}</ul>;

const Rule = ({ name, def, children }) => (
  <li>
    <b>{name}</b> <span className="text-xs text-fg-subtle">({def})</span>: {children}
  </li>
);

export default function Rules() {
  return (
    <PageShell
      width="max-w-2xl"
      title="How to play"
      subtitle="Get rid of your cards first. The order you go out decides who's President and who's the Scum."
    >
      <div className="space-y-4">
        <Section icon="🃏" title="Cards">
          <p>One 52-card deck is dealt out evenly (some players may get one extra card). Suits don&apos;t matter, only ranks:</p>
          <div className="flex justify-center pt-3 pl-9 sm:pl-4">
            {RANKS.map((r, i) => (
              <div key={r} className="-ml-9 sm:-ml-4 transition-transform hover:-translate-y-2" style={{ zIndex: i }}>
                <Card rank={r} suit={SUITS[i % 4]} size="sm" />
              </div>
            ))}
          </div>
          <p className="flex justify-between pt-1 text-xs text-fg-subtle">
            <span>← 3 is lowest</span>
            <span>2 is highest →</span>
          </p>
        </Section>

        <Section icon={<Layers size={16} />} title="Playing a trick">
          <List>
            <li>The leader plays a single, pair, triple or four of a kind of one rank. The leader can&apos;t pass.</li>
            <li>Going clockwise, each player must play the <b>same number of cards</b> at the <b>same or a higher rank</b>, or pass.</li>
            <li>Playing the <b>same rank</b> as the last play skips the next player.</li>
            <li>Once you pass, you sit out until the trick ends.</li>
            <li>When everyone else has passed (or been skipped), the last player to play wins the trick and leads the next one. If that player has already gone out, the next player clockwise leads.</li>
          </List>
        </Section>

        <Section icon="♥" title="The 2 of Hearts">
          <div className="flex items-center gap-4">
            <div className="shrink-0 -rotate-6">
              <Card rank="2" suit="Hearts" size="sm" />
            </div>
            <p>Played on its own, the 2♥ beats anything, even a pair, triple or four of a kind. It clears the trick immediately, and the player who played it leads next.</p>
          </div>
        </Section>

        <Section icon={<Crown size={16} />} title="Titles">
          <div className="py-2">
            <Ladder />
          </div>
          <p>First out is the <b>President</b>, second the <b>Vice President</b>, second-to-last the <b>Vice Scum</b> and last the <b>Scum</b>. Everyone else is Neutral. With 2 players there&apos;s only President and Scum; with 3, the middle player is Neutral.</p>
        </Section>

        <Section icon={<Shuffle size={16} />} title="Leading and card exchange">
          <List>
            <li>Round 1: whoever holds the 3♣ leads.</li>
            <li>Later rounds: the Scum leads.</li>
            <li>Before play, the Scum automatically gives their 2 best cards to the President, and the President gives 2 cards back. With 4 or more players, the Vice Scum gives their best card to the Vice President, who gives 1 card back.</li>
            <li>By default the President and Vice President give back their lowest cards automatically. With the &quot;President chooses&quot; house rule, they pick which cards to give.</li>
          </List>
        </Section>

        <Section icon={<Trophy size={16} />} title="Matches">
          <p>Whoever creates the game picks how long it lasts:</p>
          <List>
            <Rule name="Endless">play round after round for as long as you like.</Rule>
            <Rule name="Rounds">3, 5 or 10 rounds. The most title points at the end wins.</Rule>
            <Rule name="Points">first to 5, 10 or 15 title points wins.</Rule>
          </List>
          <p>
            Each round scores President <b>+2</b>, Vice President <b>+1</b>, Neutral <b>0</b>, Vice Scum <b>−1</b> and Scum{" "}
            <b>−2</b>. Ties go to whoever was President more often. The match winner earns bonus XP, and anyone can start a
            rematch.
          </p>
        </Section>

        <Section icon={<Timer size={16} />} title="Turn timer">
          <p>If your time runs out you automatically pass, or play your lowest card if you were leading.</p>
        </Section>

        <Section icon={<LogOut size={16} />} title="Leaving a game">
          <p>
            Lost your connection? Your seat is held for 60 seconds while your turns are played for you. Come back in time
            and nothing counts against you.
          </p>
          <List>
            <li>If you leave (or don&apos;t come back in time), a bot takes your seat.</li>
            <li>Leaving in the middle of a round counts as Scum for that round, with no XP, and ends your President streak.</li>
            <li>Leaving a match before it&apos;s decided forfeits it. Players who stay to the end earn a bonus.</li>
            <li>
              Your completion rate (games you stayed in to the end) shows on your profile and at the table after 5 games.
              Below 80%, others see a warning.
            </li>
            <li>You can come back with the game link and take your seat back from the next round.</li>
          </List>
        </Section>

        <Section icon={<House size={16} />} title="House rules">
          <p>Chosen when creating a game.</p>
          <List>
            <Rule name="Re-enter after passing" def="off by default">passing only skips your turn, so you can play again later in the trick.</Rule>
            <Rule name="Matching skips" def="on by default">when off, you must play strictly higher and there are no skips.</Rule>
            <Rule name="Card exchange" def="on by default">the exchange between titles described above.</Rule>
            <Rule name="President chooses cards to give back" def="off by default">the President and Vice President pick the cards they return instead of giving their lowest automatically. If time runs out, the lowest cards are given.</Rule>
            <Rule name="2♥ clears" def="on by default">when off, the 2♥ is just a normal 2.</Rule>
            <Rule name="Going out clears" def="off by default">when a player plays their last card, the pile clears and the next player still in the round leads. Nobody gets to answer that last play.</Rule>
            <Rule name="Turn timer" def="30s by default">15, 30 or 60 seconds, or no timer.</Rule>
          </List>
        </Section>

        <div className="flex flex-col items-center gap-3 pt-6 sm:flex-row sm:justify-center">
          <Link
            href="/create"
            className="w-full rounded-xl bg-primary px-6 py-3 text-center font-semibold text-primary-fg shadow-lg shadow-primary/25 transition hover:bg-primary-hover sm:w-auto"
          >
            Create a game →
          </Link>
          <Link
            href="/join"
            className="w-full rounded-xl px-6 py-3 text-center font-semibold text-primary-text outline outline-2 outline-primary-text transition hover:bg-primary-soft sm:w-auto"
          >
            Join a game
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
