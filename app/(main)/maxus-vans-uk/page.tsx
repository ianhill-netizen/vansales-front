import { LandingPage, landingMetadata } from "@/components/landing/landing-page";
import { NewVanHubSection } from "@/components/new-van-hub-section";
import { findLanding } from "@/lib/landing-pages";

export const revalidate = 300;

const def = findLanding("maxus-vans-uk")!;
export const metadata = landingMetadata(def);

export default function Page() {
  return (
    <>
      <LandingPage def={def} />
      <NewVanHubSection makeSlug="maxus" make="Maxus" />
    </>
  );
}
