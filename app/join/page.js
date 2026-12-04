import JoinGame from "@/components/game/JoinGame";
import { cleanCode } from "@/utils/site";

// Invite links (/join?gameCode=XXXXXX) unfurl with the code on the preview image.
export function generateMetadata({ searchParams }) {
  const code = cleanCode(searchParams?.gameCode);
  const title = code ? "You're invited to a game of Presidents" : "Join a game of Presidents";
  const description = code
    ? `Take a seat at table ${code}. Go out first and become President.`
    : "Enter a game code and take your seat.";
  const image = { url: code ? `/og?code=${code}` : "/og", width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    openGraph: { title, description, images: [image], type: "website", siteName: "Presidents" },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default function JoinPage() {
  return <JoinGame />;
}
