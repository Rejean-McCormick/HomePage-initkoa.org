import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("fr", "learning-cultural-transmission");
export default function Page() { return <DiscoveryThemePage locale="fr" slug="learning-cultural-transmission" />; }
