import { notFound } from "next/navigation";
import { finalArchitecture } from "@/lib/final-system";
import { getPublicChainView, publicChainMetadata } from "@/lib/koa-current-architecture";
import { FunctionalChainDetail } from "@/components/FunctionalChainDetail";

export function generateStaticParams() {
  return finalArchitecture.chains.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return publicChainMetadata((await params).id, "en");
}

export default async function ChainDetail({ params }: { params: Promise<{ id: string }> }) {
  const chain = getPublicChainView((await params).id, "en");
  if (!chain) notFound();
  return <FunctionalChainDetail chain={chain} locale="en" />;
}
