import { LinksPage } from "@/components/LinksPage";
export const metadata = {
 title: "Liens officiels — kOA",
 description: "Profils, chaînes, publications et références de l’initiative kOA.",
 alternates: {canonical: "/fr/links", languages: {en: "/links", fr: "/fr/links"}}
};
export default async function Page({searchParams}:{searchParams?:Promise<{q?:string;category?:string}>}) {
 return <LinksPage locale="fr" filters={await searchParams}/>;
}
