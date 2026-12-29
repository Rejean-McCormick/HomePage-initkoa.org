import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("fr", "multilingual-knowledge");
export default function Page() { return <DiscoveryThemePage locale="fr" slug="multilingual-knowledge" />; }
