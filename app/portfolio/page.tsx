import PortfolioPage from "@/components/PortfolioPage";
export const metadata={title:"Systems and projects atlas — kOA",description:"Explore 105 public projects and the 55 roles of the kOA target architecture.",alternates:{canonical:"/portfolio",languages:{en:"/portfolio",fr:"/fr/portfolio"}}};
export default function Page({searchParams}:{searchParams?:{q?:string;scope?:string;group?:string}}){return <PortfolioPage locale="en" filters={searchParams}/>;}
