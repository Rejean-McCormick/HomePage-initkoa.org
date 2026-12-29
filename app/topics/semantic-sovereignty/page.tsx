import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("en", "semantic-sovereignty");
export default function Page() { return <DiscoveryThemePage locale="en" slug="semantic-sovereignty" />; }
