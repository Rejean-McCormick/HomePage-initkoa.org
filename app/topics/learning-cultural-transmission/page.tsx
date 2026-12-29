import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("en", "learning-cultural-transmission");
export default function Page() { return <DiscoveryThemePage locale="en" slug="learning-cultural-transmission" />; }
