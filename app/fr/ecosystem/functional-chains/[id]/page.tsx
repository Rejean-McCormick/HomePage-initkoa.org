import { notFound } from "next/navigation";
import { finalArchitecture } from "@/lib/final-system";
import { getPublicChainView, publicChainMetadata } from "@/lib/koa-current-architecture";
import { FunctionalChainDetail } from "@/components/FunctionalChainDetail";

export function generateStaticParams() {
  return finalArchitecture.chains.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return publicChainMetadata((await params).id, "fr");
}

export default async function ChainDetailFR({ params }: { params: Promise<{ id: string }> }) {
  const chain = getPublicChainView((await params).id, "fr");
  if (!chain) notFound();
  return <FunctionalChainDetail chain={chain} locale="fr" />;
}
