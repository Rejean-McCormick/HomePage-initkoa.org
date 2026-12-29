import { DiscoveryThemesIndex } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("fr");
export default function Page() { return <DiscoveryThemesIndex locale="fr" />; }
