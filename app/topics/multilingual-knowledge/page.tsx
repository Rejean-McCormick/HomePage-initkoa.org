import { DiscoveryThemePage } from "@/components/DiscoveryThemes";
import { discoveryMetadata } from "@/lib/discovery-themes";
export const metadata = discoveryMetadata("en", "multilingual-knowledge");
export default function Page() { return <DiscoveryThemePage locale="en" slug="multilingual-knowledge" />; }
