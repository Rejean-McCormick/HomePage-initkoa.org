import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("fr", "institutional-non-domination");
export default function Page() { return <DiscoveryThemePage locale="fr" slug="institutional-non-domination" />; }
