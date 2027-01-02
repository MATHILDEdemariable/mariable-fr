# Roadmap

## Prise en main Pro — 2 janvier 2027
- [x] Remplacer Tutoriels par six missions FR/EN, deux espaces, démo Jour J et droits conservés
- [x] Ajouter accueil première visite, bannière /pro et progression personnelle persistante
- [x] Tester les règles (5 tests), parcours FR/EN à 1280/390 px avec données fictives : progression, rechargement, erreur de sauvegarde, droits, démo, bannière, langue et ouverture du mariage exemple ; 120 tests passent, compilation OK
- [ ] Confirmer la sauvegarde et la première arrivée avec un compte Pro réel : session externe indisponible

## Informations abonnement Pro — 30 décembre 2026
- [x] Placer la résiliation sous Mon abonnement, avant les formules, avec contact par e-mail
- [x] Afficher la création du compte, le début Stripe, la fréquence et les dates réelles Stripe / échéance manuelle
- [x] Vérifier les règles de dates et de propriété (5 tests), l'affichage FR/EN à 1280/390 px avec données simulées (échéance manuelle, renouvellement, résiliation programmée, indisponibilité Stripe), 115 tests passent et compilation OK
- [ ] Confirmer les dates et le portail sur un compte Stripe réel (session externe indisponible)

## Réparations & activité — 28 décembre 2026
- [x] Réparer le chargement Jour J / Liste photos et la coordination Projet
- [x] Remplacer le glisser-déposer abandonné par sa version maintenue React 19, sans changer les usages
- [x] Préserver le clic/appui pour échanger et permettre le dépôt sur un invité en vue visuelle
- [x] Étendre les traces d’activité à tous les modules partagés, sans changer les droits
- [x] Ajouter les compteurs des mariés par mariage sur /pro et l’ouverture du détail
- [x] Vérifier avec des données fictives : chargement Jour J / Liste photos, souris et tactile, compteurs /pro et ouverture du détail ; 106 tests passent
- [ ] Confirmer les parcours avec des comptes réels (session externe indisponible)

## Nettoyage avant application mobile — 27 décembre 2026
- [x] Retirer 14 anciennes pages et les fichiers qui n’étaient plus utilisés nulle part
- [x] Rediriger /accueil, /landing-generale et /detail-coordination-jourm (301) et les sortir du plan du site
- [x] Retirer les paquets inutilisés (airtable, uuid) et quatre services sans appelant
- [x] Terminer les corrections de la mise à niveau ; 217 pages répondent, pages protégées renvoyées vers la connexion avec leur adresse de retour, 100 tests passent
- [ ] Vérifier dans un compte connecté : tableau de bord, espace Pro, Jour J (connexion de test indisponible)
- [x] Remplacer la bibliothèque de glisser-déposer abandonnée par sa version maintenue compatible React 19

## SEO conseils professionnels et page Jour J FR/EN — 27 décembre 2026
- [x] Corriger le sitemap et son générateur pour les articles Pro EN
- [x] Ajouter la liste Pro EN et les alternances FR/EN pré-rendues
- [x] Traduire la page Jour J, ses liens et sa démo ; corriger vocabulaire et tarifs HT
- [x] Vérifier les parcours FR/EN, métadonnées, sitemap et affichages 1280/390 px

## Ressources pros gratuites — 27 décembre 2026
- [x] Retirer la coordination Jour J de la fenêtre FR/EN
- [x] Déplacer le bouton sous les tarifs Pro et ajouter l’accès au footer
- [x] Ajouter la liste du blog B2B au sitemap
- [x] Vérifier les fenêtres FR/EN à 1280/390 px, les boutons sous les tarifs et du footer ; compilation OK

## Identité Pro et informations Jour J — 19 décembre 2026
- [x] Deux imports distincts portrait / logo sur la fiche Pro
- [x] Titre, date, lieu et invités du mariage dans le Jour J, sa consultation et son PDF
- [x] Logo en haut à gauche, consultation neutre et boutons noirs
- [x] RPC publique réelle, consultation à 1280/722/390 px avec données de démonstration, PDF FR/EN, bascule et rechargement ; 6 tests passent, compilation OK
- [ ] Vérifier les imports portrait/logo et le Jour J interne dans un compte connecté (connexion de test indisponible pour ce projet externe)

## Co-signature Jour J et fond de plan — 19 décembre 2026
- [x] Champ « Logo de votre agence » dans les paramètres du compte Pro
- [x] En-tête du lien Jour J et du PDF signé par le wedding planner, Mariable en mention avec lien, FR/EN
- [x] Fond de plan (PDF ou image) sous les tables du plan de table, avec largeur réelle et opacité
- [x] Vérifier le lien Jour J FR/EN (ordinateur et mobile), le PDF co-signé, la conversion d’un PDF de plan ; 3 tests passent, compilation OK
- [ ] Vérifier dans un compte connecté : import du logo et fond de plan dans le plan de table (session indisponible)

## Exemples du Pro Deck — 16 décembre 2026
- [x] Clarifier les trois exemples et la citation sur la capacité d’exécution, en FR/EN
- [x] Vérifier les trois exemples et la citation EN/FR, la bascule, le rechargement et la lisibilité à 1280/390 px ; compilation OK

## Présentation Pro bilingue — 14 décembre 2026
- [x] Remplacer la slide 2 par le hook validé et quatre solutions concrètes
- [x] Traduire les neuf slides et ajouter EN/FR avec langue conservée dans le lien
- [x] Ajouter les accès au site et à Pro Solutions dans la langue choisie
- [x] Vérifier les neuf slides EN/FR en 1280, 722 et 390 px, la navigation, le rechargement, les liens et la compilation

## Résiliation Pro — 13 décembre 2026
- [x] Ajouter le bouton sous les formules et ouvrir une confirmation Stripe sécurisée
- [x] Déployer : appels sans session et jeton invalide refusés (401), 2 tests passent, affichage et redirection simulés FR/EN ordinateur/mobile, compilation OK
- [ ] Confirmer une ouverture Stripe avec un compte Pro abonné réel (session externe indisponible)

## Accueil principal et FAQ — 6 décembre 2026
- [x] Afficher Homepage à l'accueil principal et conserver /homepage
- [x] Ajouter six questions FR/EN en trois catégories avec liens tarifs et contact, et données FAQ SEO
- [x] Vérifier accueil, langues, accordéons et affichages 390/785/1280 px : aucun débordement ni erreur ; deux tests langue passent avec Vitest 3 compatible et compilation OK

## Photos du guide et offres couples — 6 décembre 2026
- [x] Afficher les photos des planners sur Homepage, prioriser les profils illustrés et conserver les monogrammes en secours
- [x] Ajouter le portrait en secours aux cartes chargées progressivement ; préserver les photos déjà visibles dans le catalogue
- [x] Clarifier les offres FR/EN sur Organiser mon mariage et placer la collaboration après les tarifs
- [x] Vérifier les photos réelles, leur ordre (8 illustrés avant 4 monogrammes), FR/EN et 390/694/1565 px ; 7 tests passent et compilation OK
- [ ] Vérifier le catalogue connecté : session indisponible pour ce Supabase externe ; affichage existant conservé

## Correctif imports — 6 décembre 2026
- [x] Corriger les sources des invités Excel, prestataires Excel et invités ajoutés au plan de table
- [x] Vérifier les trois insertions : 7 tests passent et les 77 lignes du fichier fourni passent en simulation
- [x] Garder les optimisations sans rapport inchangées ; périmètre expliqué après la question
- [ ] Vérifier l’import connecté : aucune session disponible sur le Supabase externe

## Refonte du header — 4 décembre 2026
- [x] Conserver le logo à gauche et ajouter les accès Wedding Planners / Couples au centre
- [x] Rendre FR/EN plus visible et ouvrir un menu en quatre univers, adapté au mobile
- [x] Vérifier la navigation, la bascule FR/EN, le focus clavier et le menu sur ordinateur et mobile

## Tarifs Pro hors taxes — 1 décembre 2026
- [x] Ajouter l’astérisque et la mention HT aux offres communes Pro Solutions et Abonnement, en FR/EN
- [x] Préciser HT dans la FAQ Pro et le comparatif Mariable
- [x] Vérifier dans l’aperçu les tarifs annuels et mensuels et la FAQ en FR/EN ; compilation OK

## Mariage exemple Pro — 29 novembre 2026
- [x] Exclure la démo du quota, des compteurs, de la feuille de route et de la saison
- [x] Créer automatiquement une démo unique pour les nouveaux et anciens comptes, avec badge et affichage masquable
- [x] Empêcher les doublons de démo ; 49 tests et compilation validés
- [ ] Vérifier la création et le masquage sur un compte Pro réel : session automatisée indisponible avec Supabase externe

## Accès abonnement Pro — mobile et ordinateur
- [x] Regrouper badge, boîte à outils, paramètres et passage Premium vers /pro/abonnement
- [x] Ajouter Abonnement à la navigation mobile et les outils Pro au menu Plus
- [x] Vérifier 16 tests, compilation et retour connexion sans erreur sur mobile/ordinateur
- [ ] Vérifier le menu en session Pro réelle : Supabase externe sans session disponible

## Abonnement Pro et Copilot — 24 novembre 2026
- [x] Masquer le Copilot sur tout le site sans supprimer son code
- [x] Préserver le choix d’abonnement dans le retour après connexion
- [x] Tester les quatre choix conservés après retour connexion/rechargement et l’absence du Copilot sur mobile ; 13 tests passent
- [ ] Vérifier l’ouverture Stripe après connexion : aucune session disponible sur le Supabase externe
- [ ] Publication à effectuer par Mathilde après validation

## Publication blog — 15 novembre 2026, lot 3
- [x] Publier trois articles FR et remplacer la liste des salons dans son entrée existante
- [x] Publier quatre traductions liées, contrôler tous les liens et préserver les couvertures
- [x] Ajouter sept URLs au sitemap, vérifier les seize affichages et la bascule FR/EN
- [x] Demander la publication et fournir catégories, liens retirés et limites constatées
- [ ] Confirmer le déploiement public : le dernier contrôle sert encore une ancienne version malgré la publication demandée

## Publication blog — 15 novembre 2026, lot 2
- [x] Publier les trois articles et les quatre images CDN sans modifier les autres contenus
- [x] Vérifier les liens internes et conserver tous les liens externes des tableaux de salons
- [x] Ajouter les trois URLs au sitemap et vérifier les six affichages ordinateur/mobile ; publication du site demandée

## Publication blog — 15 novembre 2026, lot 1
- [x] Publier les quatre articles français et leurs couvertures CDN, sans modifier les autres contenus
- [x] Vérifier les liens internes et fournir la liste exacte des liens retirés
- [x] Ajouter les quatre URLs au sitemap et vérifier chaque article sur ordinateur et mobile
- [x] Demander la publication du site pour livrer les textes alternatifs et le CTA unique

## Aide pro — novembre 2026
- [x] Ajouter WhatsApp Mathilde dans l’aide pro (numéro testé)
- [x] Afficher un tutoriel dédié au carnet d’adresses en FR/EN
- [x] Permettre la suppression depuis la liste des formulaires avec confirmation
- [x] Vérifier le test du contact et l’absence d’erreurs de compilation
- [ ] Vérifier les trois parcours connectés : bloqué par l’absence de session sur Supabase externe

## Publication blog — 5 novembre 2026
- [x] Publier les quatre articles fournis et leurs couvertures sans modifier les autres contenus
- [x] Vérifier les liens, un seul CTA, textes alternatifs et métadonnées
- [x] Ajouter les quatre URLs au sitemap et vérifier ordinateur/mobile sur mariable.fr
- [x] Confirmer la possibilité d’une vraie redirection 301 : non disponible dans l’hébergement actuel ; ancien article conservé

- [x] Recentrer la home sur l’application Jour J
- [x] Ajouter les parcours Couple et Pro et les offres associées
- [x] Réordonner Guides, Sélection, témoignages, conseils et FAQ
- [x] Ajouter les traductions FR/EN et vérifier mobile/desktop
- [x] Alléger le hero et enrichir le focus Jour J
- [x] Harmoniser les parcours Couple/Pro et les blocs tarifaires en vert sauge
- [x] Ajouter le tutoriel d’installation en FAQ et traduire le mockup
- [x] Vérifier les parcours et affichages FR/EN sur mobile et ordinateur
- [x] Refondre /partenariat autour de Mariable Pro et Studio avec les nouveaux visuels
- [x] Recentrer le hero /partenariat sur les deux offres et fusionner le récit Jour J

## Lot octobre (pro & couple)
- [x] Menu mobile dédié pro sur /pro
- [x] Import liste vide → lien vers liste d'invités
- [x] CSV → Tableur dans les textes
- [x] Plan de table : nom complet visible
- [ ] Rétroplanning modèle dans /pro, récupérable par mariage
- [x] Cérémonie : cortège + musiques par temps fort
- [ ] Planning Jour J : point d'étape sans horaire, lieu, attribution groupée
- [ ] Plan de table : glisser-déposer les invités, salle avec dimensions et m²

## Lot liaisons Organisation ↔ Jour J (oct. 2026)
- [x] Rétroplanning public : titre « Rétroplanning » (plus « manuel »)
- [x] Suivi prestataires rattaché au mariage, statut « Validé », lecture seule + documents pour le couple invité
- [x] Synchro : « À contacter » → tâche checklist (cochée ensuite) ; « Validé » → équipe Jour J
- [x] Trombinoscope (côté invités) + bouton « Valider pour le Jour J » → équipe Jour J avec photos
- [x] Module Décoration (kanban + vue par zone + kit indispensable)
- [x] Validation plan de table / boissons / déco → fiches dans Documents Jour J
- [x] Onglet « Conducteur » (remplace Pense-bête) + coche en direct visible sur le planning partagé

## Lot Cérémonie, Budget & Documents (oct. 2026)
- [x] Fiches organisation → « Publier en PDF dans Documents » (visible en consultation)
- [x] Photos équipe/prestataires dans la consultation
- [x] Carte bleue plan de table retirée ; liste de photos cochable dans le Conducteur (live)
- [x] Décoration : responsables Traiteur/Décorateur/Fleuriste + vue « Par responsable »
- [x] Budget identique couple/pro : sans calculatrice, 3 acomptes datés, rappel mail, ventilation cash/virement → Enveloppes Jour J
- [x] Cérémonie religieuse/laïque (cortège, musiques, discours, fiche PDF) et Mairie (dossier, témoins, timing, badge partagé)

- [x] Mon Jour J Documents : fiches publiées visibles dans l'app et la consultation
- [x] Supprimer onglet Documents standard, onglet dédié Liste photos avec validation Jour J
- [x] Menu : Décoration sous Jour J ; retirer Calculatrice budget en vue Pro
- [x] Mairie : onglets Outil / Infos
- [x] RSVP : bouton personnaliser -> onglet Mini-site
- [x] Plan de table : lisibilité, vue épurée, PDF, salle à l'échelle

## Sprint B (oct. 2026)
- [x] Tutoriel Pro complet : 2 niveaux (outils pro / espace mariage) + choix partage lecture seule vs collaboration
- [x] Catalogue de tâches : import depuis une note texte (une ligne = une tâche)
- [x] Formulaires clients : modèles Découverte & devis / Cadrage Jour J, éditables, lien sans compte, réponses + one-pager PDF

## Lot Collaboration & Logistique (nov. 2026)
- [x] Menu dashboard en 5 blocs alignés sur les formules (Organisation masquée en Coordination Jour J)
- [x] Coédition du suivi prestataires par les mariés + bouton « Contacter » le wedding planner
- [x] Filtre des étapes du rétroplanning partagées aux mariés
- [x] Plan de table : pastilles régimes (4 couleurs) + anti-doublons liste invités
- [x] Décoration : image d'inspiration par zone
- [x] Traiteur par jour d'événement (prestataires, menus, matériel, logistique, items) + fiche Jour J

- [x] Campagne Meta Guide WP (créée en pause) : cible FR + cible EN (US/UK/Europe), 10 €/jour


## Homepage et visuels — 6 décembre 2026
- [x] Anglais par défaut, choix français conservé et bouton unique Discover vers les deux parcours
- [x] Captures fournies, vidéo verticale dans les fonctionnalités et image multi-mariages réservée aux pros
- [x] Menu cinq rubriques, présentation éditoriale du guide et alternance des fonds
- [x] Vérifier langues, parcours, médias et affichages mobile/ordinateur

## Allègement Homepage — 6 décembre 2026
- [x] Supprimer la section produit redondante et placer les deux parcours sous la vidéo démo
- [x] Présenter les témoignages en style magazine sur fond noir, sans cartes
- [x] Vérifier les deux parcours, FR/EN, vidéo et affichages 390/694/1280 px : aucun débordement ni erreur ; 2 tests de langue passent

## Tutoriels Pro et accès mariés — 9 décembre 2026
- [x] Page /pro/tutoriels avec vidéos FR, niveaux, collaboration et grille pro/mariés
- [x] Mon Jour J grisé et non consultable pour les mariés invités
- [x] Cérémonie/Mairie et Documents en modification partagée (RLS), documents filtrés par mariage
- [x] Vérifier les règles : 11 tests passent, simulation RLS de cérémonie et ajout document annulée, compilation OK
- [ ] Vérifier le parcours connecté à l’écran : aucune session disponible sur ce Supabase externe
