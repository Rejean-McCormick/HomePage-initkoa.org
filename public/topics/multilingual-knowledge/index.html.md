# Multilingual knowledge without semantic drift

> Canonical HTML: https://initkoa.org/topics/multilingual-knowledge
> Markdown mirror: https://initkoa.org/topics/multilingual-knowledge/index.html.md
> Route: /topics/multilingual-knowledge
> Source: content/discovery-themes.v1.json
> Generated: 2026-12-29T16:20:33.163Z

[Open the HTML page](https://initkoa.org/topics/multilingual-knowledge)

How can one structured meaning be expressed in different languages without silently changing the facts?

Translation is not only a linguistic problem when information carries provenance, uncertainty and an authority boundary. SemantiK Architect explores the separation between structured meaning and its human-language realization, so different expressions need not create incompatible claims.

- [All questions](https://initkoa.org/topics)
- [About Réjean McCormick](https://initkoa.org/about)
- [Browse linked published reading (when available)](https://initkoa.org/reading?topic=discovery_multilingual_knowledge)
- [Français](https://initkoa.org/fr/topics/multilingual-knowledge)

## Mechanisms and contributions

### Separate meaning from expression

The documented approach uses semantic frames, grammatical and lexical resources and explicit render profiles. It aims to preserve facts and relevant status labels from selected inputs rather than add unsupported factual assertions.

### Bind realization to an explicit runtime

The target functional chain FC-12 calls for faithful output with RuntimeSet and locale trace, or an explicit missing-language verdict. Language coverage and quality become questions for scoped qualification rather than assumptions about every language.

### Keep language, validation and publication distinct

Linguistic realization does not determine which claims are true. FC-13 distinguishes reviewed editorial artifacts and publication consent from language realization; an authorized knowledge selection or translation does not by itself authorize publication.

## Illustrative scenario (not an observed deployment)

Illustrative case: an approved decision record has a known source, scope and status. A faithful French and English explanation would express the same structured information and preserve those labels. If a required linguistic profile is unavailable, the target runtime would report the limitation rather than fabricate a successful realization.

## Status and limits

Independent experimental language architecture and engineering research, not an official Wikimedia component. FC-12 and FC-13 describe target chains, not blanket integration or production qualification. Language support and quality must be evaluated for the actual profile and version.

## Public source documents and project pages

- [SemantiK Architect: documented architecture](https://initkoa.org/technology/architect)
- [Language and publishing in kOA](https://initkoa.org/learning-and-culture#publishing)
- [FC-12: multilingual realization and grammar runtime](https://initkoa.org/ecosystem/functional-chains/FC-12)
- [FC-13: reviewed multilingual publication](https://initkoa.org/ecosystem/functional-chains/FC-13)
- [Research programme: knowledge as infrastructure](https://initkoa.org/research)
- [Evidence and scope](https://initkoa.org/evidence)

These editorial pathways guide discovery. Consult the linked owner documents and dated evidence for authoritative detail and current qualification; a proposal or example is not proof of deployment.
