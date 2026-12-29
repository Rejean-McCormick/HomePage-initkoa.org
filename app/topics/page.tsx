import { DiscoveryThemesIndex } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("en");
export default function Page() { return <DiscoveryThemesIndex locale="en" />; }
