import { LinksPage } from "@/components/LinksPage";
export const metadata = {
 title: "Liens officiels — kOA",
 description: "Profils, chaînes, publications et références de l’initiative kOA.",
 alternates: {canonical: "/fr/links", languages: {en: "/links", fr: "/fr/links"}}
};
export default function Page({searchParams}:{searchParams?:{q?:string;category?:string}}) {
 return <LinksPage locale="fr" filters={searchParams}/>;
}
