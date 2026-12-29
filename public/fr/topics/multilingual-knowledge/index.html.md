# Connaissances multilingues sans dérive sémantique

> Canonical HTML: https://initkoa.org/fr/topics/multilingual-knowledge
> Markdown mirror: https://initkoa.org/fr/topics/multilingual-knowledge/index.html.md
> Route: /fr/topics/multilingual-knowledge
> Source: content/discovery-themes.v1.json
> Generated: 2026-12-29T17:03:34.783Z

[Open the HTML page](https://initkoa.org/fr/topics/multilingual-knowledge)

Comment exprimer une connaissance structurée dans plusieurs langues sans en modifier les faits ?

La traduction ne relève pas seulement de la langue lorsque les informations portent une provenance, une incertitude et un périmètre d’autorité. SemantiK Architect explore la séparation entre le sens structuré et sa réalisation dans une langue humaine : plusieurs expressions ne doivent pas devenir des affirmations incompatibles.

- [Toutes les questions](https://initkoa.org/fr/topics)
- [À propos de Réjean McCormick](https://initkoa.org/fr/about)
- [Parcourir les lectures publiées associées (si disponibles ; interface EN)](https://initkoa.org/reading?topic=discovery_multilingual_knowledge)
- [English](https://initkoa.org/topics/multilingual-knowledge)

## Mécanismes et contributions

### Distinguer le sens de son expression

L’approche documentée utilise des cadres sémantiques, des ressources grammaticales et lexicales et des profils de rendu explicites. Elle vise à préserver les faits et les statuts pertinents des entrées sélectionnées plutôt qu’à ajouter des affirmations factuelles non fondées.

### Lier la réalisation à un environnement explicite

La chaîne fonctionnelle cible FC-12 vise une réalisation fidèle avec trace du RuntimeSet et de la langue, ou un verdict explicite d’indisponibilité. La couverture et la qualité linguistiques deviennent des questions de qualification délimitée plutôt que des présomptions pour toutes les langues.

### Séparer langue, validation et publication

La réalisation linguistique n’établit pas quelles affirmations sont vraies. FC-13 distingue les documents éditoriaux révisés et le consentement à la publication de la réalisation linguistique ; une sélection de connaissances autorisée ou une traduction ne confère pas à elle seule le droit de publier.

## Scénario illustratif (pas un déploiement observé)

Cas illustratif : une décision approuvée possède une source connue, un périmètre et un statut. Une explication fidèle en français et en anglais exprimerait les mêmes informations structurées en préservant ces statuts. Si un profil linguistique requis est indisponible, le système cible signalerait cette limite plutôt que de présenter une réalisation comme réussie.

## État des travaux et limites

Architecture linguistique expérimentale indépendante et recherche en ingénierie, non un composant officiel de Wikimedia. FC-12 et FC-13 décrivent des chaînes cibles ; elles ne prouvent pas une qualification générale de l’intégration ou de la production. La couverture et la qualité linguistiques doivent être évaluées pour le profil et la version considérés.

## Documents sources et pages publiques des projets

- [SemantiK Architect : architecture documentée (EN)](https://initkoa.org/technology/architect)
- [Langue et publication dans kOA (EN)](https://initkoa.org/learning-and-culture#publishing)
- [FC-12 : réalisation multilingue et grammaire](https://initkoa.org/fr/ecosystem/functional-chains/FC-12)
- [FC-13 : publication multilingue révisée](https://initkoa.org/fr/ecosystem/functional-chains/FC-13)
- [Programme de recherche : connaissance comme infrastructure (EN)](https://initkoa.org/research)
- [Preuves et portée (EN)](https://initkoa.org/evidence)

Ces parcours éditoriaux orientent la découverte. Les documents des responsables et les preuves datées font référence pour les détails et l’état de qualification ; une proposition ou un exemple ne prouve pas un déploiement.
