// Public identity projection. The link catalogue is the source of external URLs
// and distinguishes personal identity equivalents from other public channels.
import published from "@/public/data/initkoa-links.v1.json";

const PERSON_ID = "https://initkoa.org/about#rejean-mccormick";
const PERSON_URL = "https://initkoa.org/about";

export const publicContact = published.contact;
export const publicProfileLinks = published.entries.filter(
  (entry) => entry.profileRelation === "sameAs"
);

export function publicProfileJsonLd(locale, description) {
  const fr = locale === "fr";
  const pageUrl = fr ? "https://initkoa.org/fr/about" : PERSON_URL;

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": pageUrl + "#profile",
    url: pageUrl,
    name: fr ? "À propos — Réjean McCormick" : "About — Réjean McCormick",
    inLanguage: fr ? "fr" : "en",
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Réjean McCormick",
      url: PERSON_URL,
      email: "mailto:" + publicContact,
      jobTitle: fr ? "Architecte sociotechnique" : "Socio-technical architect",
      description,
      sameAs: publicProfileLinks.map((entry) => entry.url),
    },
  };
}

export function serializePublicProfile(locale, description) {
  return JSON.stringify(publicProfileJsonLd(locale, description)).replace(/</g, "\\u003c");
}
