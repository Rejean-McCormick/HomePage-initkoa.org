import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("fr", "democratic-expertise");
export default function Page() { return <DiscoveryThemePage locale="fr" slug="democratic-expertise" />; }
