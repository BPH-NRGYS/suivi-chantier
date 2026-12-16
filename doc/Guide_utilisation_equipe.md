# Suivi de chantier NRGYS — Guide d'utilisation

Version équipe — prototype v0.3 — 16/12/2026

## 1. À quoi sert l'outil

Application pour tablette Android qui sert à mener une visite de chantier MOE et à produire le compte rendu (CR) :

- fiche affaire et liste des intervenants (MOA, entreprises par lot, bureau de contrôle…) ;
- pour chaque visite : présences, diffusion, avancement par lot, remarques générales, date de la prochaine visite ;
- observations par entreprise, avec localisation, échéance, mention « urgent » et photos annotées ;
- **plans de repérage** : fonds de plans en PDF ou en image, avec une puce numérotée par observation ;
- **reprise automatique** : chaque visite reprend les observations non levées des visites précédentes ;
- **envoi du CR par e-mail** avec choix des destinataires et des pièces jointes ;
- exports : CR en PDF, CR en Word (.docx) modifiable, observations en Excel, registre complet de l'affaire en Excel.

L'appli fonctionne **sans réseau**. Les données restent **dans la tablette**, sans serveur ni abonnement.

**Adresse de l'appli : https://bph-nrgys.github.io/suivi-chantier/** (installation : voir § 6).

## 2. Déroulé d'une visite

1. **Accueil** → ouvrir l'affaire (ou « + Nouvelle affaire »).
2. Sur la fiche affaire, renseigner les **intervenants** une fois pour toutes. L'ordre de la liste donne l'ordre des lots dans le CR (bouton ↑). Ajouter si besoin les **plans** (voir § 3).
3. **« + Nouvelle visite »** : la visite reprend le rédacteur, la diffusion et les pourcentages d'avancement de la visite précédente.
4. Onglet **Présences** : toucher Présent / Absent / Excusé pour chaque intervenant ; cocher ou décocher Diffusion.
5. Onglet **Avancement** : curseur de pourcentage et commentaire pour chaque entreprise.
6. Onglet **Observations** :
   - les observations des visites précédentes apparaissent « En cours » ; le bouton **Lever** les passe en « Levée » ;
   - **« + Observation »** pour en créer une : entreprise, localisation, texte (le micro du clavier Android permet de dicter), échéance, urgent ;
   - **📷 Prendre une photo** ouvre l'appareil photo ; toucher la photo pour l'annoter (flèche, cercle, cadre, stylo, texte, 6 couleurs, annulation) ;
   - un commentaire de suivi peut être ajouté à chaque visite (« reprise partielle », etc.).
7. Onglet **Plans** : ouvrir un plan et toucher l'endroit d'un constat pour créer l'observation directement à cet emplacement (voir § 3).
8. Onglet **Général** : remarques générales, prochaine visite.
9. Onglet **CR / Exports** : générer le CR.

Tout est enregistré automatiquement à chaque saisie : pas de bouton « Enregistrer ».

## 3. Plans de repérage

**Ajouter des plans** : fiche affaire → section **Plans** → « + Ajouter des plans (PDF ou image) ».

- Un PDF de plusieurs pages donne un plan par page.
- Chaque plan peut être renommé (par exemple « RDC – CVC ») et classé avec le bouton ↑.
- Les plans sont importés en image, avec un grand côté de 6 000 pixels au plus. Un plan A0 très détaillé peut perdre en finesse : préférer un PDF par niveau et par lot.

**Placer des puces** :

- Onglet **Plans** de la visite → ouvrir un plan. On zoome avec deux doigts et on se déplace avec un doigt ; les boutons − / + / « Tout voir » font de même.
- **Toucher le plan** à l'endroit voulu → « Créer l'observation » : la fiche s'ouvre et la puce porte le numéro de l'observation.
- **Toucher une puce** affiche l'observation (entreprise, texte, suivi) : « Ouvrir la fiche » ou « Déplacer ».
- Une observation existante se place depuis sa fiche : section **Repérage sur plan** → choisir le plan, puis toucher l'emplacement. Depuis la fiche, on peut aussi voir, déplacer ou retirer la puce.
- Couleur des puces : **bleu** = nouvelle, **orange** = en cours, **vert** = levée. Les observations levées lors d'une visite précédente n'apparaissent plus.

**Dans les exports** :

- le CR (PDF et Word) comporte une partie « Plans de repérage » avec chaque plan qui porte au moins une puce ;
- la colonne Localisation du CR indique le plan ;
- les fichiers Excel ont une colonne « Plan ».

Supprimer un plan conserve les observations : elles perdent seulement leur puce.

## 4. Les exports

| Export | Usage | Comment |
|---|---|---|
| CR en PDF | Diffusion directe | Fichier PDF : menu de partage (OneDrive, Outlook, Teams…) |
| CR en Word | Relecture et retouches sur PC | Menu de partage : OneDrive, Outlook, Teams… |
| Observations de la visite (Excel) | Suivi, tri, filtres | Menu de partage |
| Registre des observations (Excel) | Historique complet de l'affaire | Depuis la fiche affaire |
| Imprimer le CR | Impression papier | Aperçu d'impression du navigateur |

Contenu du CR :

- en-tête NRGYS ;
- identité de l'affaire ;
- présences et diffusion ;
- avancement ;
- observations par lot : n°, visite d'émission, localisation et plan, texte, échéance, statut (Nouvelle / En cours / Levée), commentaire de suivi et photos ;
- plans de repérage avec les puces (s'il y en a) ;
- remarques générales et prochaine visite.

Une observation levée figure une dernière fois au CR de sa levée, sans photo, puis disparaît des CR suivants.

**Envoi par e-mail** : onglet **CR / Exports** → **✉ Envoyer par e-mail**.

1. **Destinataires** : les intervenants qui ont une adresse sur la fiche affaire. Par défaut, ceux cochés « Diffusion » dans l'onglet Présences sont sélectionnés. Le champ « Autres adresses » est mémorisé pour l'affaire.
2. **Pièces jointes** : CR en PDF, CR en Word, observations en Excel (un ou plusieurs ; le choix est mémorisé).
3. **Objet et message** : préremplis et modifiables.
4. **Préparer l'e-mail** génère les fichiers, puis **Ouvrir dans Outlook** :
   - les adresses sont copiées dans le presse-papiers ;
   - le menu de partage s'ouvre : choisir **Outlook** ;
   - dans le champ « À » : **appui long → Coller**.

Android ne permet pas à une appli web de remplir elle-même les destinataires d'un e-mail avec pièces jointes : d'où le copier-coller. Sans réseau, l'e-mail part de la boîte d'envoi d'Outlook à la reconnexion. Sur PC, l'appli télécharge les fichiers et ouvre la messagerie avec destinataires, objet et message remplis : il reste à joindre les fichiers.

L'onglet garde la trace des trois derniers e-mails préparés (date, nombre de destinataires, formats). L'appli ne peut pas savoir si l'e-mail a réellement été envoyé.

## 5. Sauvegarde — à faire régulièrement

Les données ne sont **que dans la tablette**. Si on efface les données du navigateur, si on désinstalle l'appli ou si la tablette casse, tout est perdu.

- Accueil → **Sauvegarder** : crée un fichier `AAAAMMJJ_Sauvegarde_suivi_chantier.json` (avec les photos et les plans) à ranger sur OneDrive.
- **Restaurer un fichier** : recharge une sauvegarde sur la même tablette ou sur une autre. Les éléments existants de même identifiant sont remplacés ; les autres sont conservés.
- Un bandeau orange s'affiche quand la dernière sauvegarde date de plus de 7 jours.

Pour passer une affaire à un collègue : il restaure votre sauvegarde sur sa tablette.

## 6. Installation sur une tablette Android

1. Ouvrir **Chrome** et aller sur **https://bph-nrgys.github.io/suivi-chantier/** ;
2. menu **⋮** (en haut à droite) → **Installer l'application** (ou « Ajouter à l'écran d'accueil ») ;
3. ouvrir l'appli une première fois avec du réseau. Elle fonctionne ensuite sans réseau.

Au premier lancement : Accueil → **Réglages** → saisir votre nom dans « Rédacteur par défaut des CR ».

L'appli se met à jour seule quand la tablette est connectée : il n'y a rien à réinstaller.

## 7. À savoir et vos retours

| Point | À savoir |
|---|---|
| Données | Uniquement dans la tablette : **sauvegarder au moins une fois par semaine** sur OneDrive (voir § 5) |
| Plusieurs tablettes | Pas de synchronisation : une affaire se transmet par sauvegarde puis restauration |
| Format du CR | Proposition provisoire, à ajuster avec vos remarques |
| Plans | De préférence un PDF par niveau et par lot ; signaler un plan illisible après import |
| Photos | Au-delà de quelques centaines de photos, le fichier de sauvegarde devient lourd |
| Appareils | Prévue pour les tablettes Android ; non testée sur iPad |

**Vos retours** sont attendus : ce qui manque ou gêne dans le CR (rubriques, formulations), l'ergonomie, les incidents rencontrés. Si vous en avez, un CR de visite type et votre liste de lots habituelle aideront à ajuster le format.
