import { HomeClient } from "@/components/home-client";
import { getCurrentProfile } from "@/lib/profile";
import { getQuotes } from "@/lib/quotes";

export default async function Home() {
  const profile = await getCurrentProfile();
  const quotes = await getQuotes();

  return <HomeClient initialProfile={profile} initialQuotes={quotes} />;
}
