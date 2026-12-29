import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("fr", "decision-to-action");
export default function Page() { return <DiscoveryThemePage locale="fr" slug="decision-to-action" />; }
