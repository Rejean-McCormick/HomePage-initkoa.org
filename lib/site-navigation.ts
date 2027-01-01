export const MOSAIC_URL = "https://mosaic.uckk.org/";
export const KING_KLOWN_SHOWCASE_URL = "https://kk.uckk.org/";
export const KING_KLOWN_SHOWCASE_EN_URL = "https://kk.uckk.org/en.html";
export const KOALI_GUIDE_URL = KING_KLOWN_SHOWCASE_URL + "koali/";
export const KOALI_GUIDE_EN_URL = KOALI_GUIDE_URL + "en/";
export const UNIVERSITY_URL = "https://uckk.org/";
export const AUDIT_URL =
  "https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/?lang=en#apps";
export const AUDIT_MAP_URL =
  "https://rejean-mccormick.github.io/kOA-Digital-Ecosystem-GitHub-Audit/?lang=en#cartographie";
export const SITE_TITLE = "kOA — Knowledge in Common";
export const SITE_DESCRIPTION =
  "The kOA Initiative: the kOA Digital Ecosystem, political and institutional proposals, the King Klown Universe and related projects.";

export const capabilities = [
  { id: "understand", title: "Find & understand", description: "Follow a claim back to its sources and see what is still uncertain.", href: "/technology/kristal", link: "Explore Kristal" },
  { id: "learn", title: "Learn & share", description: "Turn experience into something others can learn from, practise and teach.", href: "/learning-and-culture#learning", link: "Explore learning" },
  { id: "create", title: "Collaborate & create", description: "Bring different skills together and keep the reasoning behind the work.", href: "/platforms/konnaxion", link: "Explore Konnaxion" },
  { id: "choose", title: "Choose & govern", description: "Compare options, evidence and perspectives under visible rules.", href: "/ecosystem/functional-chains/FC-07", link: "See the decision workflow" },
  { id: "act", title: "Organize & act", description: "Carry a plan into assigned work with context and clear responsibilities.", href: "/platforms/orgo", link: "Explore Orgo" },
  { id: "respond", title: "Respond & coordinate", description: "Help teams keep track of changing conditions and unfinished work.", href: "/ecosystem/functional-chains/FC-08", link: "See the operations workflow" },
  { id: "remember", title: "Remember & improve", description: "Make results, corrections and lessons useful to the next person or team.", href: "/evidence", link: "See how work is documented" },
  { id: "publish", title: "Publish & reach people", description: "Give knowledge new forms while keeping its sources and rights visible.", href: "/learning-and-culture#publishing", link: "Explore publishing" },
] as const;

export const navigation = [
  { label: "Explore", href: "/#capabilities", links: [
    { label: "The kOA Multiplier", href: "/impact", keywords: "human potential collective capacity cumulative civilizational impact multiplier recognition coordination expertise adoption learning governance multilingual local-first potentiel humain capacité collective civilisation expertise" },
    { label: "Explore by question", href: "/topics", keywords: "questions themes topics research governance knowledge languages resilience" },
    { label: "Four capabilities", href: "/#capabilities", keywords: "knowledge learn create decide work capacity" },
    { label: "AI independence and offline operation", href: "/#autonomy", keywords: "no AI optional local-first offline autonomy" },
    { label: "Applications and contexts", href: "/#applications", keywords: "organizations institutions communities research education" },
    { label: "Explore the 13 Worlds", href: "/connections?type=worlds", keywords: "scenarios worlds health public services education hôpital école" },
    { label: "Koali Scenario Mosaic", href: MOSAIC_URL, keywords: "scenarios examples webby" },
  ] },
  { label: "kOA Digital Ecosystem", href: "/ecosystem", links: [
    { label: "Systems and responsibilities", href: "/ecosystem", keywords: "architecture owners" },
    { label: "Ecosystem Connections", href: "/connections", keywords: "koa graph cartography bridge aliases relationships journeys audit applications evidence directory" },
    { label: "Functional chains", href: "/ecosystem/functional-chains", keywords: "target design contracts" },
    { label: "Platforms", href: "/platforms", keywords: "konnaxion orgo" },
    { label: "Systems and projects atlas", href: "/portfolio", keywords: "103 projects public portfolio atlas role system application" },
    { label: "Technology catalog", href: "/technology", keywords: "kristal semantik language software" },
    { label: "Research programme", href: "/research", keywords: "research engineering partnerships" },
  ] },
  { label: "Learning & Culture", href: "/learning-and-culture", links: [
    { label: "Learning and publishing", href: "/learning-and-culture", keywords: "learn publish ekole education" },
    { label: "Ékole learning engine", href: "/learning-and-culture#learning", keywords: "ekole curriculum pathways" },
    { label: "Publication and language", href: "/learning-and-culture#publishing", keywords: "semantik architect bokristal books distribution" },
    { label: "King Klown Univers-City", href: UNIVERSITY_URL, keywords: "uckk moodle campus course account" },
    { label: "Kin City", href: "/infrastructures/kin-city", keywords: "virtual city roblox" },
    { label: "Koali", href: KOALI_GUIDE_EN_URL, keywords: "king klown koa-linux story anatomy" },
    { label: "Watch & Listen", href: "/play", keywords: "videos music media play" },
  ] },
  { label: "Initiative & Proposals", href: "/initiatives", links: [
    { label: "The kOA Initiative", href: "/initiative", keywords: "initiative technology politics king klown culture" },
    { label: "Why the Digital Ecosystem?", href: "/why", keywords: "mission principles" },
    { label: "Research & partnerships", href: "/research", keywords: "engineering sovereignty knowledge human collective capacity research dossiers" },
    { label: "Civic Governance Proposal", href: "/initiatives/civic-governance", keywords: "constitution governance" },
    { label: "Infrastructures", href: "/infrastructures", keywords: "offline energy local computing" },
    { label: "Pi Theory", href: "/research/pi-theory", keywords: "philosophy metaphysics" },
    { label: "Kristal Farms", href: "/infrastructures/kristal-farms", keywords: "renewable remote compute energy" },
    { label: "Ukraine Peace Plan", href: "/initiatives/ukraine-peace-plan", keywords: "freeze vote rebuild proposal" },
  ] },
  { label: "Evidence & Documentation", href: "/evidence", links: [
    { label: "Evidence and status", href: "/evidence", keywords: "tests validation evidence webby" },
    { label: "Engineering audit", href: AUDIT_URL, keywords: "audit test reports evidence" },
    { label: "Reading library", href: "/reading", keywords: "reading articles documents research" },
    { label: "Links and publications", href: "/links", keywords: "contact profiles channels publications links official mediatheque références liens" },
    { label: "Context Packs", href: "/technology/context-packs", keywords: "AI documentation resources" },
    { label: "About", href: "/about", keywords: "réjean mccormick founder contact" },
  ] },
] as const;
