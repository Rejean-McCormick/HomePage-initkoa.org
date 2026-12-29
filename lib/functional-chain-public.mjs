// Shared read-only editorial views of the existing C0 public architecture.
// No deployment evidence, new owners, or changes to C0 are inferred.
const INDEX_PATH = "/ecosystem/functional-chains";
const FR_OUTCOME_OVERRIDES = {
  "FC-20": "Un ensemble explicable d’hypothèses diagnostiques progressivement affinées, soumis aux politiques cliniques et de confidentialité.",
};
// Preserve the French owner copy previously maintained by the page itself.
const FR_OWNER_COPY = {
  "FC-01": "Skope / EncyK intégré",
  "FC-13": "Spek / SemantiK-Architect / responsables de la publication des sites",
  "FC-14": "Konfid / Daat / PEP de chaque propriétaire",
  "FC-15": "Konductor / adaptateurs des propriétaires",
  "FC-17": "Koali-Spaces / responsables des interfaces des produits",
  "FC-18": "KristalDiag / KonnaxionDiag / outils LevelUpDiag / kOA C0",
  "FC-19": "Kontainer / Konstellation-Light / responsables de la création",
  "FC-20": "Klinik / Pathos (qualification indépendante et autorisation clinique distinctes)",
  "FC-23": "Interaction-Kernel / Daat / les deux produits propriétaires concernés",
  "FC-24": "Chaque propriétaire de produit / hébergeur de plateforme / diagnostics indépendants",
};
const ORIENTATION_IDS = ["FC-04", "FC-05", "FC-06", "FC-22"];
const COPY = {
  en: {
    indexTitle: "24 functional chains — kOA Digital Ecosystem target system",
    indexDescription: "The target functional capabilities of the federated kOA Digital Ecosystem, explicitly distinguished from implemented or deployed behavior.",
    indexHeading: "Functional chains",
    indexIntro: "Each chain describes an independent capability, its owner and its intended result. The chains compose only through explicitly adopted and tested contracts.",
    indexScopeNote: "Design specification: none of these catalogue entries is a claim that the full chain is deployed.",
    scopeNote: "This is a public summary of the final target architecture, not an operational status report. Implementation, contract acceptance and deployment need independent owner evidence.",
    provenanceNote: "The documentation portal may reflect an older snapshot; consult its source provenance and date rather than assuming synchronization.",
    statusLabel: "Target design — not qualified",
    relatedHeading: "Related editorial orientation",
    relatedNote: "These links help explain Kristal and public discovery. They do not extend the owners, demonstrate an integration, or establish qualification or deployment.",
  },
  fr: {
    indexTitle: "24 chaînes fonctionnelles — Écosystème numérique kOA",
    indexDescription: "Les capacités fonctionnelles de l’architecture cible, distinctes des preuves de réalisation et de déploiement.",
    indexHeading: "Chaînes fonctionnelles",
    indexIntro: "Chaque chaîne décrit une capacité indépendante, ses responsables et le résultat visé. Les chaînes se composent au moyen de contrats explicitement adoptés et testés.",
    indexScopeNote: "Spécification de conception : aucune fiche ne constitue à elle seule une preuve de déploiement.",
    scopeNote: "Résumé public de l’architecture cible, et non bilan opérationnel. La réalisation, l’acceptation des contrats et le déploiement nécessitent des preuves distinctes de leurs propriétaires.",
    provenanceNote: "Le portail documentaire peut refléter un instantané plus ancien ; consulter la provenance et la date de ses sources plutôt que de supposer leur synchronisation.",
    statusLabel: "Architecture cible — non qualifiée",
    relatedHeading: "Repères éditoriaux associés",
    relatedNote: "Ces liens aident à comprendre Kristal et la découverte publique. Ils ne modifient pas les responsabilités, ne démontrent pas une intégration et ne prouvent ni la qualification ni le déploiement.",
  },
};

function assertLocale(locale) {
  if (locale !== "en" && locale !== "fr") throw new Error("Unsupported public chain locale");
}
function chainId(value) {
  if (typeof value !== "string") return null;
  const id = value.toUpperCase();
  return id.trim() === id && /^FC-\d{2}$/.test(id) ? id : null;
}
export function publicChainHref(id, locale) {
  assertLocale(locale);
  const normalized = id === "" ? "" : chainId(id);
  if (normalized === null) throw new Error("Invalid public chain identifier");
  return (locale === "fr" ? "/fr" : "") + INDEX_PATH + (normalized ? "/" + normalized : "");
}
function languagePaths(id) {
  return { en: publicChainHref(id, "en"), fr: publicChainHref(id, "fr") };
}
function currentCopy(chain, translations, locale) {
  if (locale === "en") return { title: chain.title, description: chain.outcome };
  const entry = translations.chains["chain:" + chain.id];
  if (!entry?.title?.fr || !entry?.description?.fr) {
    throw new Error("Missing public chain localization: " + chain.id);
  }
  return {
    title: entry.title.fr,
    description: FR_OUTCOME_OVERRIDES[chain.id] ?? entry.description.fr,
  };
}
function chainDocumentationUrl(chain) {
  // Same owner documentation mapping as the existing HTML detail route.
  const pattern = new RegExp("^docs/target/functional-chains/chains/" + chain.id + "-[a-z0-9-]+\\.md$");
  if (chain.source_path.trim() !== chain.source_path || !pattern.test(chain.source_path)) throw new Error("Invalid public functional chain source path");
  return "https://docs.initkoa.org/" + chain.source_path
    .replace(/^docs\/target\//, "final-system/")
    .replace(/\.md$/, "/");
}
function namedOwnerReferences(chain, architecture, translations, locale) {
  const names = new Set(chain.owners.split(" / ").map((part) => part.trim()));
  // Treat only exact tokens as repository identities; keep raw owners separately.
  return architecture.repositories.flatMap((entry) => {
    if (!/^Rejean-McCormick\/[A-Za-z0-9_.-]+$/.test(entry.repository)) {
      throw new Error("Invalid public C0 repository identity");
    }
    const name = entry.repository.split("/")[1];
    if (!names.has(name)) return [];
    const translation = translations.repositories?.["repo:" + entry.repository];
    const canUseFR = locale === "fr" && translation?.en === entry.role && !!translation.fr;
    return [{
      repository: entry.repository,
      role: canUseFR ? translation.fr : entry.role,
      roleLanguage: canUseFR ? "fr" : "en",
      href: "https://github.com/" + entry.repository,
    }];
  });
}
function relatedLinks(architecture, translations, id, locale) {
  if (!ORIENTATION_IDS.includes(id)) return [];
  const fr = locale === "fr";
  const result = ORIENTATION_IDS.filter((other) => other !== id).map((other) => {
    const chain = architecture.chains.find((candidate) => candidate.id === other);
    if (!chain) throw new Error("Missing public orientation chain " + other);
    return { href: publicChainHref(other, locale), label: other + " — " + currentCopy(chain, translations, locale).title };
  });
  result.push({
    href: "/technology/kristal",
    label: fr ? "Kristal — présentation publique (EN)" : "Kristal — public orientation",
  });
  if (id === "FC-22") result.push(
    { href: fr ? "/fr/about" : "/about", label: fr ? "Identité publique" : "Public identity" },
    { href: fr ? "/fr/topics" : "/topics", label: fr ? "Découverte par question" : "Discovery by question" },
    { href: "/reading", label: fr ? "Bibliothèque de lecture (interface EN)" : "Reading library" },
  );
  return result;
}
function validateProjection(architecture) {
  if (architecture?.format !== "koa.public-architecture.v1"
    || architecture.classification !== "PUBLIC_DESIGN_METADATA_ONLY"
    || architecture.status !== "TARGET_DESIGN_NOT_DEPLOYMENT_EVIDENCE"
    || typeof architecture.as_of !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(architecture.as_of)) {
    throw new Error("Invalid public C0 target architecture projection");
  }
}
export function buildPublicChainView(architecture, translations, id, locale) {
  assertLocale(locale);
  validateProjection(architecture);
  const normalized = chainId(id);
  const chain = architecture.chains.find((entry) => entry.id === normalized);
  if (!chain) return undefined;
  if (chain.state !== "target_design_not_qualified") throw new Error("Unexpected C0 public chain state");
  const copy = currentCopy(chain, translations, locale);
  return {
    id: chain.id,
    ...copy,
    owners: locale === "fr" ? FR_OWNER_COPY[chain.id] ?? chain.owners : chain.owners,
    ownerReferences: namedOwnerReferences(chain, architecture, translations, locale),
    state: chain.state,
    statusLabel: COPY[locale].statusLabel,
    asOf: architecture.as_of,
    sourcePath: chain.source_path,
    documentationUrl: chainDocumentationUrl(chain),
    href: publicChainHref(chain.id, locale),
    languages: languagePaths(chain.id),
    scopeNote: COPY[locale].scopeNote,
    provenanceNote: COPY[locale].provenanceNote,
    relatedHeading: COPY[locale].relatedHeading,
    relatedNote: COPY[locale].relatedNote,
    relatedLinks: relatedLinks(architecture, translations, chain.id, locale),
  };
}
export function buildPublicChainIndex(architecture, translations, locale) {
  assertLocale(locale);
  validateProjection(architecture);
  return {
    title: COPY[locale].indexTitle,
    description: COPY[locale].indexDescription,
    heading: COPY[locale].indexHeading,
    intro: COPY[locale].indexIntro,
    scopeNote: COPY[locale].indexScopeNote,
    provenanceNote: COPY[locale].provenanceNote,
    statusLabel: COPY[locale].statusLabel,
    href: publicChainHref("", locale),
    languages: languagePaths(""),
    asOf: architecture.as_of,
    chains: architecture.chains.map((chain) => buildPublicChainView(architecture, translations, chain.id, locale)),
  };
}
