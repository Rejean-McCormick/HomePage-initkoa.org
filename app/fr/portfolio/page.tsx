import PortfolioPage from "@/components/PortfolioPage";
export const metadata={title:"Atlas des systèmes et projets — kOA",description:"Explorer les 103 projets publics et les 54 rôles de l’architecture cible kOA.",alternates:{canonical:"/fr/portfolio",languages:{en:"/portfolio",fr:"/fr/portfolio"}}};
export default async function Page({searchParams}:{searchParams?:Promise<{q?:string;scope?:string;group?:string}>}){return <PortfolioPage locale="fr" filters={await searchParams}/>;}
