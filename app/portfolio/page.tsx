import PortfolioPage from "@/components/PortfolioPage";
export const metadata={title:"Systems and projects atlas — kOA",description:"Explore 103 public projects and the 54 roles of the kOA target architecture.",alternates:{canonical:"/portfolio",languages:{en:"/portfolio",fr:"/fr/portfolio"}}};
export default async function Page({searchParams}:{searchParams?:Promise<{q?:string;scope?:string;group?:string}>}){return <PortfolioPage locale="en" filters={await searchParams}/>;}
