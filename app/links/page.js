import { LinksPage } from "@/components/LinksPage";
export const metadata = {
  title: "Official links — kOA",
  description: "Official profiles, channels, publications and reference links of the kOA Initiative.",
  alternates: {canonical: "/links", languages: {en: "/links", fr: "/fr/links"}}
};
export default async function Page({searchParams}) {
  return <LinksPage locale="en" filters={await searchParams}/>;
}
