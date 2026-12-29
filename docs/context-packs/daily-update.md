# Mise à jour hebdomadaire des Context Packs (Windows)

Le builder dispose d'un mode autonome, sans interface graphique. La tâche Windows s'exécute par défaut **chaque lundi à 05:00 (heure locale)**. Le nom historique de la tâche (`kOA Context Pack Daily`), l'option CLI `--daily` et le nom du journal sont conservés pour compatibilité : une réinstallation remplace la tâche quotidienne existante, elle n'en crée pas une deuxième.

## Installation ou mise à jour

Extraire les fichiers de la mise à jour à la racine du dépôt du site, en remplaçant les fichiers correspondants. Cette archive ne contient pas les Context Packs générés, ni le site. Les modifications du site et des autres sources sont intactes.

Dans PowerShell sous le compte Windows habituel :

```powershell
cd C:\mycode\HomePage\HomePage
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\tools\install-context-pack-task.ps1" -PythonExecutable "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe"
```

Pour choisir un autre jour et/ou une autre heure, ajouter par exemple `-Day Sunday -At '06:30'`. L'installateur accepte également `-Remote origin -Branch main` et `-RunNow` (lance une mise à jour réelle).

Pour vérifier la génération sans commit ni push :

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe" .\tools\context_pack_builder.pyw --daily --check-only --site-repo (Get-Location).Path --remote origin --branch main
```

Pour lancer une vraie mise à jour immédiatement :

```powershell
Start-ScheduledTask -TaskName 'kOA Context Pack Daily'
```

## Sources locales

Les 24 sources existantes ont été conservées. Les douze chemins obsolètes ont été réconciliés avec le registre `docs/inventory/repositories.md` du snapshot kOA Digital Ecosystem du 29 décembre 2026. Les URL publiques des 24 packs restent stables même si le nom du remote change.

Le builder n'effectue aucun pull, checkout ou stash automatique dans les sources. Il lit les dépôts locaux avec la politique de corpus déjà en vigueur et exige que les sources Git sélectionnées soient propres et committées. Une source auparavant autorisée comme dossier (Power Dynamics) est traitée comme Git si le chemin pointe à présent sur une racine Git. Les exceptions dossier autorisées restent applicables aux dossiers non Git. Les wikis locaux existants ne sont ni tirés ni écrasés ; un wiki absent peut être cloné comme auparavant.

## Publication partielle sécurisée

- Un repo absent, sale, ou en erreur est signalé dans le journal : sa dernière version publiée est conservée sans modification, si elle existe. Les autres packs peuvent être mis à jour.
- Toutes les versions retenues et les nouveaux packs passent le validateur officiel du site, inchangé. Si la première validation globale échoue, les nouveaux packs modifiés sont testés séparément avec ce même validateur. Seuls les packs individuellement rejetés sont rétablis à leur version publiée (ou non publiés s'ils sont nouveaux). Le manifeste et le sitemap sont recalculés et la validation globale est relancée. Un échec non attribuable à un pack, une validation finale échouée ou aucun dépôt réussi interdit tout push.
- Le worktree temporaire est créé et géré avec des fins de ligne LF, sans modifier la configuration Git de l'utilisateur. Les octets de départ sont vérifiés contre les objets Git publiés; les octets validés sont vérifiés une nouvelle fois contre le commit avant push.
- Une ligne source qui reproduit le séparateur réservé des sections `FILE:` reçoit un antislash de protection dans le pack exporté (y compris si elle était déjà préfixée d'antislashs). Le header `body_escape: add-one-backslash-before-nested-file-divider-v1` signale cette convention. Les empreintes portent sur le texte exporté. Aucun fichier source n'est modifié.
- Les noms de fichiers ne sont plus déduits d'un remote absent. Aucun pack non explicitement retiré n'est supprimé par inférence pendant la tâche automatique.
- La génération a lieu dans un worktree Git temporaire basé sur la branche distante du site. Le checkout et l'index locaux restent intacts ; seuls les artefacts gérés sont publiés, sans push forcé. Aucun commit/push si les packs et index sont identiques.
- Un dépôt en erreur sera réessayé lors du prochain lancement. Pour le reprendre immédiatement, régulariser ses changements avec un commit choisi par l'opérateur, puis relancer la tâche. Ne pas stasher ou committer automatiquement des brouillons destinés à rester privés.

Python 3.10+, Git et Node.js doivent être disponibles au compte Windows qui exécute la tâche. Le compte doit être connecté. Le PC n'est pas réveillé ; Windows rattrape une exécution manquée dès que les conditions le permettent. Le planificateur peut refaire deux tentatives espacées de 30 minutes si l'exécution échoue entièrement.

## État et journal

```powershell
Get-ScheduledTask -TaskName 'kOA Context Pack Daily'
Get-ScheduledTaskInfo -TaskName 'kOA Context Pack Daily'
Get-Content "$env:LOCALAPPDATA\kOA\ContextPackBuilder\logs\context-pack-daily.log" -Tail 40
```

Ajouter `-Wait` au dernier appel suit le journal en continu, même après la fin du travail : `Ctrl+C` quitte seulement cette surveillance. Chercher les lignes `MISE À JOUR PARTIELLE`, `Terminé`, ou `Échec`. Le code de sortie est 0 pour succès complet ou partiel validé (avec ou sans publication), 1 pour erreur et 3 si une autre opération est en cours.

Pour désactiver la tâche :

```powershell
Disable-ScheduledTask -TaskName 'kOA Context Pack Daily'
```

Pour la réactiver, utiliser `Enable-ScheduledTask -TaskName 'kOA Context Pack Daily'`. Pour la supprimer sans supprimer les Context Packs, utiliser `Unregister-ScheduledTask -TaskName 'kOA Context Pack Daily' -Confirm:$false`.

## Vérification de la mise à jour

Les tests locaux s'exécutent avec `python tools/test_context_pack_daily.py` et requièrent Git et Node.js. Ils utilisent des dépôts Git temporaires, sans accéder aux dépôts de l'utilisateur ni au réseau.
