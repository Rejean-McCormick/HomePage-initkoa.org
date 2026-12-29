# Mise à jour : Context Packs quotidiens

Cette livraison conserve l’intégration précédente de la page d’impact et les Context Packs existants. Ajout d’un mode autonome et d’un installateur Planificateur de tâches Windows.

## Installation

Intégrer les fichiers dans le dépôt du site. Depuis PowerShell, dans ce dépôt :

```powershell
.\tools\install-context-pack-task.ps1
```

La tâche **kOA Context Pack Daily** démarre à 05:00 heure locale, sous le compte connecté, sans enregistrement de mot de passe. L'utilisateur peut choisir une autre heure, branche ou distant et demander une exécution immédiate avec `-RunNow`. Le PC n'est pas réveillé automatiquement ; si l'heure est manquée, Windows peut exécuter la tâche quand les conditions le permettent. Voir [instructions complètes](docs/context-packs/daily-update.md).

## Comportement

- Génération à partir des dépôts locaux sélectionnés selon la politique existante ; les sources Git sélectionnées doivent être à jour, committées et propres. Les exceptions de corpus en dossier autorisées par la politique sont conservées.
- Worktree Git temporaire isolé depuis le commit de la branche distante cible ; aucune modification du checkout ou de l'index Git de travail du site.
- Validation des packs obligatoire. Aucun push forcé ; aucune publication si le contenu/ancrage des index est inchangé ou si une génération/validation échoue.
- Régénération des index IA et commit des seuls fichiers générés lorsque la génération valide contient des changements ; publication par push explicite vers la branche configurée.
- Verrou partagé avec le mode graphique pour exclure les opérations simultanées.
- Journal local avec rotation, et mode `--check-only` sans commit ni push.

## Contrôles

- Tests d'intégration automatiques avec un véritable dépôt Git local et son distant local : exécution de vérification sans publication ; génération, validation et publication de la fixture ; seconde exécution inchangée sans commit ; refus d'une source non propre ; refus d'un manifeste corrompu ; préservation des changements indexés/non indexés du site, verrou interprocessus, rejet d’un push concurrent, mode dossier autorisé et refus d’un dossier modifié pendant la lecture.
- La plateforme de travail actuelle est Linux : l'installateur Planificateur de tâches Windows n'a pas été exécuté. Aucun dépôt GitHub ou tâche Windows réelle n'a été modifié ici ; l'installation sur l'ordinateur de l'utilisateur est nécessaire.
