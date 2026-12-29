import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("en", "institutional-non-domination");
export default function Page() { return <DiscoveryThemePage locale="en" slug="institutional-non-domination" />; }
