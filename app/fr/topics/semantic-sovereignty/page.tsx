import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("fr", "semantic-sovereignty");
export default function Page() { return <DiscoveryThemePage locale="fr" slug="semantic-sovereignty" />; }
