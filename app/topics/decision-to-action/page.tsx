import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("en", "decision-to-action");
export default function Page() { return <DiscoveryThemePage locale="en" slug="decision-to-action" />; }
