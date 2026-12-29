'use strict';
/* =====================================================================
   Pilotage ISTA — référentiels, paramètres et jeu de démonstration.
   Toutes les personnes, entreprises et notes sont FICTIVES.
   ===================================================================== */

const REF_DEFAULT = {
  categories: [
    { nom: 'Enseignement', prio: 10, couleur: 'Vert' },
    { nom: 'Stage', prio: 20, couleur: 'Bleu' },
    { nom: 'Vacances', prio: 30, couleur: 'Gris' },
    { nom: 'Soutenance', prio: 40, couleur: 'Violet' },
    { nom: 'Rattrapage', prio: 50, couleur: 'Rouge clair' },
    { nom: 'Délibération', prio: 55, couleur: 'Bleu nuit', ajout: true },
    { nom: 'Examens', prio: 60, couleur: 'Orange' },
    { nom: 'Jour férié national', prio: 70, couleur: 'Rouge' },
    { nom: 'Jour férié religieux', prio: 80, couleur: 'Rouge foncé' },
    { nom: 'Élection', prio: 85, couleur: 'Marron' },
    { nom: 'Fermeture exceptionnelle', prio: 90, couleur: 'Noir' },
    { nom: 'Suspension des cours', prio: 100, couleur: 'Rouge foncé' },
  ],
  // Les quatre dernières teintes n'ont pas de code dans le classeur : propositions.
  couleurs: {
    'Vert': '#00B050', 'Bleu': '#4F81BD', 'Gris': '#BFBFBF', 'Orange': '#F79646',
    'Rouge': '#C00000', 'Violet': '#7030A0', 'Noir': '#000000',
    'Rouge clair': '#E8807F', 'Marron': '#8B5A2B', 'Rouge foncé': '#7A0019', 'Bleu nuit': '#1F3864',
  },
  couleursProposees: ['Rouge clair', 'Marron', 'Rouge foncé', 'Bleu nuit'],
  priorites: ['Critique', 'Haute', 'Normale', 'Faible'],
  pilotes: ['Direction', 'Département', 'Scolarité', 'Enseignant', 'Laboratoire', 'État'],
  semestres: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'MS1', 'MS2', 'MS3', 'MS4'],
  niveaux: ['L1', 'L2', 'L3', 'M1', 'M2'],
  // index = jour JavaScript (0 = dimanche)
  jours: [
    { nom: 'Dimanche', ens: true }, { nom: 'Lundi', ens: true }, { nom: 'Mardi', ens: true },
    { nom: 'Mercredi', ens: true }, { nom: 'Jeudi', ens: true }, { nom: 'Vendredi', ens: false },
    { nom: 'Samedi', ens: true },
  ],
  genres: ['Masculin', 'Féminin'],
  secteurs: ['Industrie', 'Agroalimentaire', 'Pétrole et Gaz', 'Énergie', 'Électronique', 'Mécanique', 'Chimie',
    'Pharmaceutique', 'Santé', 'BTP', 'Environnement', "Laboratoire d'essais", "Laboratoire d'étalonnage",
    'Organisme de certification', 'Université', 'Centre de recherche', 'Administration', 'Services', 'Autre'],
  statutsEntreprise: ['Public', 'Privé', 'Mixte'],
  satisfaction: ['Très satisfaisante', 'Satisfaisante', 'Moyenne', 'Insuffisante', 'Non évaluée'],
  grades: ['Professeur', 'Maître de conférences A', 'Maître de conférences B', 'Maître Assistant A',
    'Maître Assistant B', 'Industriel', 'Vacataire'],
  statutsEnseignant: ['Permanent', 'Vacataire', 'Associé'],
  statutsActivite: ['Actif', 'En congé', 'Retraité', 'Mutation', 'Détachement'],
  modesEnseignement: ['Présentiel', 'Hybride', 'À distance'],
  modesSeance: ['Présentielle', 'En ligne', 'Hybride'],
  typesSeance: ['Cours', 'TD', 'TP', 'CC', 'Examen', 'Examen de rattrapage', 'Examen de dette',
    'Sortie pédagogique', 'Soutenance', 'Séminaire'],
  statutsSeance: ['Réalisée', 'Partiellement réalisée', 'Non réalisée'],
  motifs: ['Absence enseignant', 'Absence des étudiants', 'Salle indisponible', 'Panne de matériel',
    'Fermeture exceptionnelle', 'Activité institutionnelle', 'Autre'],
  statutsPedagogiques: ['Actif', 'Non actif', 'Congé académique', 'Réintégré', 'Transféré vers ISTA'],
  decisions: ['Admis', 'Admis avec dette', 'Ajourné', 'Exclu', 'Abandon', 'Congé académique', 'En instance',
    'Transfert hors ISTA', 'RAS', 'Doublon'],
  diplome: ['OUI', 'Ajourné', 'Pas concerné'],
  typesStage: ['Initiation', 'Immersion', 'Fin de cycle'],
  statutsStage: ['Non planifié', 'Recherche en cours', 'Placé', 'En cours', 'Terminé', 'Validé', 'Non validé'],
  statutsEcheance: ['Terminé', 'En retard', 'Urgent', 'À faire'],
};

const SETTINGS_DEFAULT = {
  dateAnalyse: '',               // vide = aujourd'hui
  heuresParSemaine: 36,
  methodeVolume: 'classeur',      // 'classeur' (36 h/semaine/niveau) ou 'maquette' (volumes des modules)
  seuilUrgentJours: 7,
  toleranceRetardMin: 0,
  margeRisqueModule: 10,
  objectifReussite: 80,
  seuilAbsence: 10,
  objectifSemainesEffectives: 13,
  heureMin: '08:00',
  heureMax: '17:30',
  evenementsCourtsIgnores: false, // un évènement d'un jour ne change pas le type de la semaine
  stageParNiveau: { L1: '', L2: 'Initiation', L3: 'Fin de cycle', M1: 'Immersion', M2: 'Fin de cycle' },
};

/* KPI : sens = max (plus haut = mieux), min (plus bas = mieux), info (suivi sans objectif) */
const KPI_DEFS = [
  { code: 'ENS_PREV', cat: 'Enseignements', libelle: 'Séances déclarées', unite: '', sens: 'info', formule: 'Nombre de séances déclarées (à remplacer par les séances de l’emploi du temps dès son import)', regle: 'à valider' },
  { code: 'ENS_REAL', cat: 'Enseignements', libelle: 'Séances réalisées', unite: '', sens: 'info', formule: 'Séances au statut « Réalisée »', regle: 'confirmée' },
  { code: 'ENS_PART', cat: 'Enseignements', libelle: 'Séances partiellement réalisées', unite: '', sens: 'min', objectif: 0, seuil: 5, formule: 'Séances au statut « Partiellement réalisée »', regle: 'confirmée' },
  { code: 'ENS_NON', cat: 'Enseignements', libelle: 'Séances non réalisées', unite: '', sens: 'min', objectif: 0, seuil: 5, formule: 'Séances au statut « Non réalisée »', regle: 'confirmée' },
  { code: 'ENS_TAUX', cat: 'Enseignements', libelle: 'Taux de réalisation des séances', unite: '%', sens: 'max', objectif: 100, seuil: 10, formule: 'Réalisées ÷ séances prévues (les partielles sont comptées à part)', regle: 'à valider' },
  { code: 'ENS_RECUP', cat: 'Enseignements', libelle: 'Séances de récupération', unite: '', sens: 'info', formule: 'Séances déclarées « récupération = oui »', regle: 'confirmée' },
  { code: 'ENS_TRECUP', cat: 'Enseignements', libelle: 'Taux de récupération', unite: '%', sens: 'max', objectif: 100, seuil: 30, formule: 'Séances récupérées ÷ séances à récupérer (non réalisées)', regle: 'à valider' },
  { code: 'VH_PREV', cat: 'Volume horaire', libelle: 'Heures prévues à date', unite: 'h', sens: 'info', formule: 'Jours effectifs écoulés × (36 h ÷ jours d’enseignement par semaine) × niveaux', regle: 'à valider' },
  { code: 'VH_REAL', cat: 'Volume horaire', libelle: 'Heures réalisées', unite: 'h', sens: 'info', formule: 'Somme des heures réalisées déclarées', regle: 'confirmée' },
  { code: 'VH_ECART', cat: 'Volume horaire', libelle: 'Écart prévu − réalisé', unite: 'h', sens: 'min', objectif: 0, seuil: 50, formule: 'Heures prévues à date − heures réalisées', regle: 'confirmée' },
  { code: 'VH_TAUX', cat: 'Volume horaire', libelle: 'Taux de réalisation horaire à date', unite: '%', sens: 'max', objectif: 100, seuil: 20, formule: 'Réalisé ÷ prévu à date', regle: 'à valider' },
  { code: 'VH_TAUX_AN', cat: 'Volume horaire', libelle: 'Taux de réalisation sur l’année', unite: '%', sens: 'info', formule: 'Réalisé ÷ volume annuel prévu (méthode du classeur : 172 ÷ 972)', regle: 'confirmée' },
  { code: 'PRG_AVG', cat: 'Programmes', libelle: 'Avancement moyen des modules', unite: '%', sens: 'max', objectif: 'auto', seuil: 10, formule: 'Moyenne de la dernière valeur d’avancement déclarée, modules actifs du semestre en cours. Objectif = avancement théorique à date', regle: 'à valider' },
  { code: 'PRG_NONCOM', cat: 'Programmes', libelle: 'Modules non commencés', unite: '', sens: 'min', objectif: 0, seuil: 1, formule: 'Modules actifs du semestre en cours sans aucune séance', regle: 'confirmée' },
  { code: 'PRG_RISK', cat: 'Programmes', libelle: 'Modules à risque', unite: '', sens: 'min', objectif: 0, seuil: 2, formule: 'Avancement < avancement théorique − marge', regle: 'à valider' },
  { code: 'PON_RET', cat: 'Ponctualité', libelle: 'Retard moyen', unite: 'min', sens: 'min', objectif: 0, seuil: 10, formule: 'Moyenne des retards positifs (début réel − heure prévue)', regle: 'confirmée' },
  { code: 'PON_TAUX', cat: 'Ponctualité', libelle: 'Taux de séances en retard', unite: '%', sens: 'min', objectif: 0, seuil: 20, formule: 'Séances dont le retard dépasse la tolérance ÷ séances réalisées', regle: 'à valider' },
  { code: 'ASS_EFF', cat: 'Assiduité étudiants', libelle: 'Effectif moyen par séance', unite: '', sens: 'info', formule: 'Moyenne des effectifs déclarés', regle: 'confirmée' },
  { code: 'ASS_PRES', cat: 'Assiduité étudiants', libelle: 'Présents en moyenne', unite: '', sens: 'info', formule: 'Moyenne de (effectif − absents)', regle: 'confirmée' },
  { code: 'ASS_ABS', cat: 'Assiduité étudiants', libelle: 'Absents en moyenne', unite: '', sens: 'info', formule: 'Moyenne des absents déclarés', regle: 'confirmée' },
  { code: 'ASS_TAUX', cat: 'Assiduité étudiants', libelle: 'Taux moyen d’absence', unite: '%', sens: 'min', objectif: 10, seuil: 5, formule: 'Somme des absents ÷ somme des effectifs', regle: 'confirmée' },
  { code: 'TYP_COURS', cat: 'Types de séance', libelle: 'Heures de cours', unite: 'h', sens: 'info', formule: 'Heures réalisées en Cours', regle: 'confirmée' },
  { code: 'TYP_TD', cat: 'Types de séance', libelle: 'Heures de TD', unite: 'h', sens: 'info', formule: 'Heures réalisées en TD', regle: 'confirmée' },
  { code: 'TYP_TP', cat: 'Types de séance', libelle: 'Heures de TP', unite: 'h', sens: 'info', formule: 'Heures réalisées en TP', regle: 'confirmée' },
  { code: 'TYP_PART_TP', cat: 'Types de séance', libelle: 'Part des TP dans les heures', unite: '%', sens: 'max', objectif: 25, seuil: 10, formule: 'Heures de TP ÷ heures réalisées (formation à forte composante pratique)', regle: 'à valider' },
  { code: 'CAL_SEMENS', cat: 'Calendrier', libelle: 'Semaines d’enseignement (type Enseignement)', unite: '', sens: 'info', formule: 'Semaines dont l’évènement dominant est « Enseignement »', regle: 'confirmée' },
  { code: 'CAL_JPERD', cat: 'Calendrier', libelle: 'Jours d’enseignement perdus à date', unite: 'j', sens: 'min', objectif: 0, seuil: 3, formule: 'Jours prévus couverts par un évènement à impact, hors vacances et examens', regle: 'à valider' },
  { code: 'CAL_SEMEFF_S1', cat: 'Calendrier', libelle: 'Semaines effectives S1', unite: '', sens: 'max', objectif: 'param:objectifSemainesEffectives', seuil: 1, formule: 'Jours effectifs du S1 ÷ jours d’enseignement par semaine', regle: 'à valider' },
  { code: 'CAL_SEMEFF_S2', cat: 'Calendrier', libelle: 'Semaines effectives S2', unite: '', sens: 'max', objectif: 'param:objectifSemainesEffectives', seuil: 1, formule: 'Jours effectifs du S2 ÷ jours d’enseignement par semaine', regle: 'à valider' },
  { code: 'RES_EFF', cat: 'Résultats académiques', libelle: 'Effectif évalué (année précédente)', unite: '', sens: 'info', formule: 'Inscrits hors congés académiques, doublons et « En instance »', regle: 'à valider' },
  { code: 'RES_REUSS', cat: 'Résultats académiques', libelle: 'Taux de réussite', unite: '%', sens: 'max', objectif: 'param:objectifReussite', seuil: 10, formule: '(Admis + admis avec dette) ÷ effectif évalué', regle: 'confirmée' },
  { code: 'RES_SANS', cat: 'Résultats académiques', libelle: 'Taux d’admission sans dette', unite: '%', sens: 'max', objectif: 65, seuil: 10, formule: 'Admis sans dette ÷ effectif évalué', regle: 'confirmée' },
  { code: 'RES_ABAND', cat: 'Résultats académiques', libelle: 'Taux d’abandon et d’exclusion', unite: '%', sens: 'min', objectif: 3, seuil: 3, formule: '(Abandon + exclu) ÷ effectif évalué', regle: 'à valider' },
  { code: 'RES_DIPL', cat: 'Résultats académiques', libelle: 'Diplômés', unite: '', sens: 'info', formule: 'Inscriptions marquées « Diplômé = OUI »', regle: 'confirmée' },
  { code: 'STG_CONC', cat: 'Stages', libelle: 'Étudiants concernés par un stage', unite: '', sens: 'info', formule: 'Inscrits dont le niveau exige un stage', regle: 'à valider' },
  { code: 'STG_PLAC', cat: 'Stages', libelle: 'Étudiants placés', unite: '', sens: 'info', formule: 'Stage avec entreprise et convention signée', regle: 'confirmée' },
  { code: 'STG_TAUX', cat: 'Stages', libelle: 'Taux de placement', unite: '%', sens: 'max', objectif: 100, seuil: 40, formule: 'Placés ÷ concernés', regle: 'confirmée' },
  { code: 'STG_DUREE', cat: 'Stages', libelle: 'Stages de durée non conforme', unite: '', sens: 'min', objectif: 0, seuil: 2, formule: 'Durée (fin − début) différente de la durée réglementaire', regle: 'à valider' },
  { code: 'ENT_ACT', cat: 'Entreprises partenaires', libelle: 'Entreprises partenaires actives', unite: '', sens: 'info', formule: 'Statut partenaire = Actif', regle: 'confirmée' },
  { code: 'ENT_CONV', cat: 'Entreprises partenaires', libelle: 'Conventions actives', unite: '', sens: 'info', formule: 'Convention signée et date d’expiration non dépassée', regle: 'confirmée' },
  { code: 'ENT_UTIL', cat: 'Entreprises partenaires', libelle: 'Taux d’utilisation des partenaires', unite: '%', sens: 'max', objectif: 70, seuil: 50, formule: 'Entreprises ayant accueilli ≥ 1 stagiaire ÷ entreprises actives', regle: 'confirmée' },
  { code: 'ENT_EXP', cat: 'Entreprises partenaires', libelle: 'Conventions expirant sous 90 jours', unite: '', sens: 'min', objectif: 0, seuil: 2, formule: 'Date d’expiration dans les 90 prochains jours', regle: 'à valider' },
  { code: 'ECH_RET', cat: 'Échéances administratives', libelle: 'Échéances en retard', unite: '', sens: 'min', objectif: 0, seuil: 1, formule: 'Date limite dépassée et non réalisée', regle: 'confirmée' },
  { code: 'ECH_URG', cat: 'Échéances administratives', libelle: 'Échéances urgentes', unite: '', sens: 'info', formule: 'Date limite dans le seuil d’urgence', regle: 'confirmée' },
  { code: 'ECH_DELAI', cat: 'Échéances administratives', libelle: 'Réalisées dans les délais', unite: '%', sens: 'max', objectif: 100, seuil: 20, formule: 'Réalisées avant la date limite ÷ réalisées', regle: 'à valider' },
];

const ALERT_RULES = [
  { code: 'A1', libelle: 'Taux de réalisation horaire critique', kpi: 'VH_TAUX', op: '<', seuil: 80, gravite: 'Critique', actif: true, source: 'classeur' },
  { code: 'A2', libelle: 'Heures réalisées inférieures aux heures prévues', kpi: 'VH_ECART', op: '>', seuil: 0, gravite: 'Haute', actif: true, source: 'classeur' },
  { code: 'A3', libelle: 'Absences d’enseignants', kpi: 'X_ABS_ENS', op: '>', seuil: 0, gravite: 'Haute', actif: true, source: 'classeur' },
  { code: 'A4', libelle: 'Séances avec retard', kpi: 'PON_TAUX', op: '>', seuil: 15, gravite: 'Normale', actif: true, source: 'classeur' },
  { code: 'A5', libelle: 'Séances non réalisées', kpi: 'ENS_NON', op: '>', seuil: 0, gravite: 'Haute', actif: true, source: 'classeur' },
  { code: 'A6', libelle: 'Modules à risque de retard de programme', kpi: 'PRG_RISK', op: '>', seuil: 0, gravite: 'Haute', actif: true, source: 'ajout' },
  { code: 'A7', libelle: 'Modules non commencés', kpi: 'PRG_NONCOM', op: '>', seuil: 0, gravite: 'Normale', actif: true, source: 'ajout' },
  { code: 'A8', libelle: 'Échéances administratives en retard', kpi: 'ECH_RET', op: '>', seuil: 0, gravite: 'Haute', actif: true, source: 'ajout' },
  { code: 'A9', libelle: 'Taux d’absence des étudiants élevé', kpi: 'ASS_TAUX', op: '>', seuil: 10, gravite: 'Normale', actif: true, source: 'ajout' },
  { code: 'A10', libelle: 'Conventions de stage expirant bientôt', kpi: 'ENT_EXP', op: '>', seuil: 0, gravite: 'Faible', actif: true, source: 'ajout' },
];

const ROLES = {
  directeur: { nom: 'Directeur', perms: { dashboard: 'r', calendrier: 'w', seances: 'r', enseignants: 'r', etudiants: 'r', stages: 'r', echeances: 'w', kpi: 'w', rapports: 'r', admin: 'r' } },
  chef: { nom: 'Chef de département', perms: { dashboard: 'r', calendrier: 'w', seances: 'w', enseignants: 'w', etudiants: 'w', stages: 'w', echeances: 'w', kpi: 'w', rapports: 'r', admin: 'r' } },
  scolarite: { nom: 'Scolarité', perms: { dashboard: 'r', calendrier: 'r', seances: 'r', enseignants: 'r', etudiants: 'w', stages: 'r', echeances: 'w', kpi: 'r', rapports: 'r', admin: '' } },
  enseignant: { nom: 'Enseignant', perms: { dashboard: 'r', calendrier: 'r', seances: 'own', enseignants: 'r', etudiants: '', stages: 'r', echeances: 'r', kpi: '', rapports: '', admin: '' } },
  stages: { nom: 'Responsable des stages', perms: { dashboard: 'r', calendrier: 'r', seances: '', enseignants: 'r', etudiants: 'r', stages: 'w', echeances: 'w', kpi: 'r', rapports: 'r', admin: '' } },
  qualite: { nom: 'Responsable qualité', perms: { dashboard: 'r', calendrier: 'r', seances: 'r', enseignants: 'r', etudiants: 'r', stages: 'r', echeances: 'r', kpi: 'r', rapports: 'r', admin: 'r' } },
  admin: { nom: 'Administrateur', perms: { dashboard: 'r', calendrier: 'w', seances: 'w', enseignants: 'w', etudiants: 'w', stages: 'w', echeances: 'w', kpi: 'w', rapports: 'r', admin: 'w' } },
};

/* Règles de calcul déduites du classeur (chapitre 7 du cahier des charges). */
const REGLES = [
  { id: 'R1', titre: 'Génération du calendrier', statut: 'confirmée', texte: 'Semaines du dimanche au samedi à partir de la rentrée. Le type d’une semaine est celui de l’évènement de plus forte priorité d’affichage qui la recouvre. Les jours fériés sont rattachés à la semaine qui contient leur date.', params: ['evenementsCourtsIgnores'] },
  { id: 'R2', titre: 'Jours d’enseignement', statut: 'à valider', texte: 'Jours prévus = jours d’enseignement configurés compris dans un semestre ; jours perdus = jours prévus couverts par un évènement « impact = oui » ; effectifs = prévus − perdus ; semaines effectives = jours effectifs ÷ jours d’enseignement par semaine (le classeur divise par 5 alors qu’il configure 6 jours).', params: [] },
  { id: 'R3', titre: 'Volume horaire', statut: 'à valider', texte: 'Prévu par niveau = 36 h par semaine, au prorata des jours effectifs. Réalisé = somme des heures réalisées. Taux à date = réalisé ÷ prévu à date ; taux annuel = réalisé ÷ prévu sur l’année.', params: ['heuresParSemaine'] },
  { id: 'R4', titre: 'Échéances', statut: 'confirmée', texte: 'Jours restants = date limite − date d’analyse. Terminé si « réalisé le » est renseigné, sinon En retard si la date limite est dépassée, sinon Urgent sous le seuil, sinon À faire.', params: ['seuilUrgentJours'] },
  { id: 'R5', titre: 'Retard d’une séance', statut: 'confirmée', texte: 'Retard = début réel − heure prévue, si positif. Taux de retard = séances dont le retard dépasse la tolérance ÷ séances réalisées.', params: ['toleranceRetardMin'] },
  { id: 'R6', titre: 'Absences des étudiants', statut: 'confirmée', texte: 'Taux = somme des absents ÷ somme des effectifs déclarés.', params: ['seuilAbsence'] },
  { id: 'R7', titre: 'Avancement des modules', statut: 'à valider', texte: 'Avancement = dernière valeur cumulée déclarée ; jamais en baisse ni au-delà de 100 (avertissement). À risque = avancement < théorique à date − marge.', params: ['margeRisqueModule'] },
  { id: 'R8', titre: 'Taux de réalisation des séances', statut: 'à valider', texte: 'Réalisées ÷ prévues. Sans emploi du temps importé, les séances prévues sont les séances déclarées : limite signalée sur le tableau de bord.', params: [] },
  { id: 'R9', titre: 'Récupération', statut: 'à valider', texte: 'Chaque séance non réalisée crée une dette de récupération par module et groupe ; une séance déclarée « récupération » la solde.', params: [] },
  { id: 'R10', titre: 'Promotion annuelle', statut: 'à valider', texte: 'Admis et admis avec dette passent au niveau supérieur (dettes conservées) ; ajourné redouble ; exclu, abandon et transfert sortent ; congé académique réintégré au même niveau ; L3 et M2 admis diplômés ; doublons de matricule détectés.', params: [] },
  { id: 'R11', titre: 'Résultats académiques', statut: 'confirmée', texte: 'Réussite = (admis + admis avec dette) ÷ effectif évalué hors congés académiques.', params: ['objectifReussite'] },
  { id: 'R12', titre: 'Stages', statut: 'à valider', texte: 'Concernés = niveau exigeant un stage ; placés = entreprise + convention signée ; durée comparée à la durée réglementaire de l’année.', params: ['stageParNiveau'] },
  { id: 'R13', titre: 'Entreprises', statut: 'confirmée', texte: 'Convention active si signée et non expirée ; taux d’utilisation = entreprises ayant accueilli ≥ 1 stagiaire ÷ entreprises actives.', params: [] },
  { id: 'R14', titre: 'Contrôles de saisie des séances', statut: 'confirmée', texte: 'Refus : absents > effectif, doublon (enseignant, module, date, heure, groupe), heures réalisées > fin − début, avancement > 100. Avertissement : heure hors plage, avancement en baisse, date hors semestre ou non ouvrée.', params: ['heureMin', 'heureMax'] },
];

/* ------------------------------------------------------------------ */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const clone = (o) => JSON.parse(JSON.stringify(o));

function seedState() {
  const R = mulberry32(20262027);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const rint = (a, b) => a + Math.floor(R() * (b - a + 1));
  const chance = (p) => R() < p;
  const add = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };
  const dow = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };

  const S = {
    schema: 3,
    ref: clone(REF_DEFAULT),
    settings: clone(SETTINGS_DEFAULT),
    anneeCourante: '2026-2027',
    annees: [
      { id: '2025-2026', libelle: '2025-2026', statut: 'archivée', rentree: '2025-09-21', s1Debut: '2025-09-21', s1Fin: '2026-01-22', s2Debut: '2026-02-01', s2Fin: '2026-06-04',
        vacHiverDebut: '2025-12-18', vacHiverFin: '2026-01-03', vacPrintempsDebut: '2026-03-19', vacPrintempsFin: '2026-04-04', vacEteDebut: '2026-07-01', vacEteFin: '2026-09-19',
        semEns: 16, semExam: 2, semRattrapage: 1, stageInitiation: 4, stageImmersion: 8, stageFinCycle: 12 },
      { id: '2026-2027', libelle: '2026-2027', statut: 'active', rentree: '2026-09-27', s1Debut: '2026-09-27', s1Fin: '2027-01-28', s2Debut: '2027-02-07', s2Fin: '2027-06-10',
        vacHiverDebut: '2026-12-17', vacHiverFin: '2027-01-02', vacPrintempsDebut: '2027-03-18', vacPrintempsFin: '2027-04-03', vacEteDebut: '2027-07-01', vacEteFin: '2027-09-15',
        semEns: 16, semExam: 2, semRattrapage: 1, stageInitiation: 4, stageImmersion: 8, stageFinCycle: 12 },
    ],
    depts: [
      { id: 'MMQ', nom: 'Mesures, Métrologie et Qualité', court: 'MMQ', niveaux: ['L1', 'L2', 'L3', 'M1', 'M2'] },
      { id: 'GIM', nom: 'Génie industriel et Maintenance (démo)', court: 'GIM', niveaux: ['L1', 'L2', 'L3', 'M1'] },
    ],
    events: [], echeances: [], enseignants: [], modules: [], etudiants: [], inscriptions: [], seances: [],
    entreprises: [], stages: [], kpiDefs: clone(KPI_DEFS), alertRules: clone(ALERT_RULES), alertStates: {},
    users: [], audit: [], imports: [], seq: 5000,
  };

  /* ---------- Agenda 2026-2027 (niveau institut) ---------- */
  let evn = 0;
  const ev = (debut, fin, categorie, intitule, pilote, priorite, impact, recup, semestre, extra) =>
    S.events.push(Object.assign({ id: 'EV' + (++evn), anneeId: '2026-2027', debut, fin, categorie, intitule, pilote, priorite, impact, recup, semestre }, extra || {}));
  ev('2026-09-27', '2027-01-28', 'Enseignement', 'Semestre 1', 'Direction', 'Haute', 'Non', 'Non', 'S1');
  ev('2027-02-07', '2027-06-10', 'Enseignement', 'Semestre 2', 'Direction', 'Haute', 'Non', 'Non', 'S2');
  ev('2026-12-17', '2027-01-02', 'Vacances', "Vacances d'hiver", 'État', 'Normale', 'Oui', 'Non', 'S1');
  ev('2027-03-18', '2027-04-03', 'Vacances', 'Vacances de printemps', 'État', 'Normale', 'Oui', 'Non', 'S2');
  ev('2027-07-01', '2027-09-15', 'Vacances', "Vacances d'été", 'État', 'Normale', 'Oui', 'Non', 'Hors semestre');
  ev('2026-11-01', '2026-11-01', 'Jour férié national', 'Anniversaire du 1er Novembre 1954', 'État', 'Haute', 'Oui', 'Oui', 'S1');
  ev('2027-01-01', '2027-01-01', 'Jour férié national', 'Nouvel an', 'État', 'Normale', 'Oui', 'Non', 'S1');
  ev('2027-01-12', '2027-01-12', 'Jour férié national', 'Yennayer', 'État', 'Haute', 'Oui', 'Oui', 'S1');
  ev('2027-05-01', '2027-05-01', 'Jour férié national', 'Fête du Travail', 'État', 'Normale', 'Oui', 'Oui', 'S2');
  ev('2027-07-05', '2027-07-05', 'Jour férié national', "Fête de l'Indépendance", 'État', 'Normale', 'Oui', 'Non', 'Hors semestre');
  ev('2027-03-09', '2027-03-11', 'Jour férié religieux', 'Aïd el-Fitr (date à confirmer)', 'État', 'Haute', 'Oui', 'Oui', 'S2');
  ev('2027-05-16', '2027-05-17', 'Jour férié religieux', 'Aïd el-Adha (date à confirmer)', 'État', 'Haute', 'Oui', 'Oui', 'S2');
  ev('2027-06-06', '2027-06-06', 'Jour férié religieux', 'Awal Mouharram (date à confirmer)', 'État', 'Normale', 'Oui', 'Non', 'S2');
  ev('2027-06-15', '2027-06-15', 'Jour férié religieux', 'Achoura (date à confirmer)', 'État', 'Normale', 'Oui', 'Non', 'Hors semestre');
  ev('2027-01-17', '2027-01-28', 'Examens', 'Examens du semestre 1', 'Département', 'Critique', 'Oui', 'Non', 'S1');
  ev('2027-01-31', '2027-02-04', 'Délibération', 'Délibérations du semestre 1', 'Département', 'Haute', 'Non', 'Non', 'Hors semestre');
  ev('2027-05-23', '2027-06-03', 'Examens', 'Examens du semestre 2', 'Département', 'Critique', 'Oui', 'Non', 'S2');
  ev('2027-06-07', '2027-06-10', 'Délibération', 'Délibérations du semestre 2', 'Département', 'Haute', 'Oui', 'Non', 'S2');
  ev('2027-06-13', '2027-06-19', 'Rattrapage', 'Session de rattrapage', 'Département', 'Haute', 'Non', 'Non', 'Hors semestre');
  ev('2027-06-20', '2027-06-22', 'Délibération', 'Délibérations de rattrapage', 'Département', 'Haute', 'Non', 'Non', 'Hors semestre');
  ev('2027-06-23', '2027-06-30', 'Soutenance', 'Soutenances de fin de cycle', 'Département', 'Haute', 'Non', 'Non', 'Hors semestre');
  ev('2026-10-14', '2026-10-14', 'Fermeture exceptionnelle', 'Intempéries : fermeture de l’institut', 'Direction', 'Critique', 'Oui', 'Oui', 'S1', { modele: 'Conditions météorologiques' });
  // Modèles d'évènements imprévus (sans date)
  ev('', '', 'Suspension des cours', 'Décision ministérielle', 'État', 'Critique', 'Oui', 'Oui', '', { estModele: true });
  ev('', '', 'Fermeture exceptionnelle', 'Conditions météorologiques', 'Direction', 'Critique', 'Oui', 'Oui', '', { estModele: true });
  ev('', '', 'Fermeture exceptionnelle', 'Réquisition des locaux', 'Direction', 'Haute', 'Oui', 'Oui', '', { estModele: true });

  /* ---------- Échéances ---------- */
  const ech = [
    ['Validation des emplois du temps du S1', 'Chef de département', '2026-09-06', '2026-09-20', '2026-09-19', 'Critique'],
    ['Affectation des groupes de TD et de TP', 'Scolarité', '2026-09-20', '2026-10-01', '2026-10-03', 'Haute'],
    ['Désignation des encadreurs de stage', 'Responsable des stages', '2026-10-01', '2026-10-25', '', 'Haute'],
    ['Remontée des fiches de vœux du M1', 'Scolarité', '2026-10-05', '2026-10-30', '', 'Haute'],
    ['Bilan d’avancement des programmes (mi-semestre)', 'Chef de département', '2026-10-20', '2026-11-01', '', 'Critique'],
    ['Vérification périodique des instruments du laboratoire', 'Laboratoire', '2026-10-01', '2026-11-15', '', 'Normale'],
    ['Rapport d’auto-évaluation qualité', 'Responsable qualité', '2026-10-15', '2026-11-30', '', 'Normale'],
    ['Planning des examens du S1', 'Chef de département', '2026-11-15', '2026-12-10', '', 'Haute'],
    ['Signature des conventions de stage du S2', 'Responsable des stages', '2026-11-01', '2027-01-15', '', 'Haute'],
    ['Emplois du temps du S2', 'Chef de département', '2027-01-10', '2027-02-01', '', 'Haute'],
    ['Saisie des notes du S1', 'Enseignants', '2027-01-29', '2027-02-03', '', 'Critique'],
    ['Procès-verbaux des délibérations du S1', 'Chef de département', '2027-01-31', '2027-02-05', '', 'Critique'],
  ];
  ech.forEach((e, i) => S.echeances.push({ id: 'ECH' + (i + 1), deptId: 'MMQ', anneeId: '2026-2027', activite: e[0], responsable: e[1], debut: e[2], limite: e[3], realiseLe: e[4], priorite: e[5] }));
  [0, 1, 3, 4, 7, 10].forEach((k, i) => {
    const e = ech[k];
    S.echeances.push({ id: 'ECHG' + (i + 1), deptId: 'GIM', anneeId: '2026-2027', activite: e[0], responsable: e[1], debut: e[2], limite: e[3], realiseLe: i < 3 ? add(e[3], -2) : '', priorite: e[5] });
  });

  /* ---------- Identités fictives ---------- */
  const PM = ['Amine', 'Yacine', 'Karim', 'Walid', 'Sofiane', 'Riad', 'Nassim', 'Bilal', 'Islam', 'Mehdi', 'Anis', 'Hamza', 'Ayoub', 'Oussama', 'Abdelkader', 'Mohamed', 'Rayan', 'Ilyes', 'Zakaria', 'Fares', 'Adel', 'Samir'];
  const PF = ['Amina', 'Sara', 'Lina', 'Meriem', 'Yasmine', 'Imane', 'Nour', 'Khadidja', 'Rania', 'Lydia', 'Asma', 'Selma', 'Houda', 'Ikram', 'Feriel', 'Chaima', 'Wissem', 'Dounia', 'Nesrine', 'Kenza', 'Souad', 'Nadia'];
  const NOMS = ['Benali', 'Haddad', 'Mansouri', 'Bouzid', 'Cherif', 'Khelifi', 'Saadi', 'Brahimi', 'Meziane', 'Amrani', 'Boudiaf', 'Larbi', 'Hamidi', 'Zerrouki', 'Belkacem', 'Ouali', 'Taleb', 'Kaci', 'Rahmani', 'Djebbar', 'Ferhat', 'Hadj Ali', 'Bensalem', 'Mokrani', 'Aissaoui', 'Laib', 'Guerroudj', 'Chaouch', 'Slimani', 'Bouchama', 'Remili', 'Tebboune', 'Zitouni', 'Gherbi'];
  const person = () => { const f = chance(0.52); return { genre: f ? 'Féminin' : 'Masculin', prenom: pick(f ? PF : PM), nom: pick(NOMS) }; };

  /* ---------- Enseignants ---------- */
  const SPEC = {
    MMQ: ['Métrologie dimensionnelle', 'Métrologie électrique', 'Statistique', 'Qualité et normalisation', 'Instrumentation', 'Physique', 'Chimie analytique', 'Mathématiques appliquées', 'Électronique'],
    GIM: ['Maintenance', 'Génie industriel', 'Automatique', 'Mathématiques', 'Fiabilité', 'Logistique'],
  };
  const grades = ['Professeur', 'Maître de conférences A', 'Maître de conférences B', 'Maître de conférences B', 'Maître Assistant A', 'Maître Assistant A', 'Maître Assistant B', 'Industriel', 'Vacataire'];
  S.depts.forEach((dp) => {
    const n = dp.id === 'MMQ' ? 9 : 6;
    for (let i = 1; i <= n; i++) {
      const p = person(); const g = grades[(i - 1) % grades.length];
      const code = `ENS-${dp.id}-${String(i).padStart(2, '0')}`;
      S.enseignants.push({
        id: code, code, deptId: dp.id, nom: p.nom, prenom: p.prenom, grade: g,
        statut: g === 'Vacataire' ? 'Vacataire' : g === 'Industriel' ? 'Associé' : 'Permanent',
        specialite: SPEC[dp.id][(i - 1) % SPEC[dp.id].length], domaine: SPEC[dp.id][(i + 2) % SPEC[dp.id].length],
        email: `${p.prenom[0].toLowerCase()}.${p.nom.toLowerCase().replace(/[^a-z]/g, '')}@ista-demo.dz`,
        telephone: `0${pick(['5', '6', '7'])}${rint(10, 99)} ${rint(10, 99)} ${rint(10, 99)} ${rint(10, 99)}`,
        bureau: `B${rint(1, 3)}-${rint(10, 40)}`, recrutement: `${rint(2004, 2022)}-09-01`,
        encadreur: g !== 'Vacataire' ? 'Oui' : 'Non', activite: 'Actif', observations: '', volumePrevu: 0,
      });
    }
  });

  /* ---------- Modules ---------- */
  const MODS = {
    MMQ: [
      ['MET101', 'Introduction à la métrologie', 'L1', 'S1', 'UEF1', 6, 3, 'Présentiel', 22.5, 22.5, 0, 0, 1],
      ['MAT101', 'Mathématiques 1', 'L1', 'S1', 'UEF1', 6, 3, 'Présentiel', 22.5, 22.5, 0, 0, 8],
      ['PHY101', 'Physique 1 : mécanique', 'L1', 'S1', 'UEF2', 5, 2, 'Présentiel', 22.5, 15, 15, 0, 6],
      ['MET102', 'Métrologie électrique', 'L1', 'S2', 'UEF1', 6, 3, 'Présentiel', 22.5, 15, 22.5, 0, 2],
      ['CAP201', 'Capteurs et chaîne de mesure', 'L2', 'S3', 'UEF1', 6, 3, 'Présentiel', 22.5, 15, 22.5, 0, 5],
      ['STA201', 'Statistique appliquée à la mesure', 'L2', 'S3', 'UEM1', 5, 2, 'Présentiel', 22.5, 22.5, 0, 0, 3],
      ['ELN201', 'Électronique de mesure', 'L2', 'S3', 'UEF2', 5, 2, 'Présentiel', 22.5, 15, 15, 0, 9],
      ['INC301', 'Incertitudes de mesure (GUM)', 'L3', 'S5', 'UEF1', 6, 3, 'Présentiel', 22.5, 22.5, 15, 0, 3],
      ['ETA301', 'Étalonnage et vérification des instruments', 'L3', 'S5', 'UEF1', 6, 3, 'Présentiel', 22.5, 0, 30, 15, 1],
      ['QUA301', 'Management de la qualité ISO 9001', 'L3', 'S5', 'UEM1', 4, 2, 'Hybride', 22.5, 15, 0, 0, 4],
      ['PFC302', 'Projet de fin de cycle', 'L3', 'S6', 'UEM2', 8, 4, 'Présentiel', 0, 0, 0, 45, 4],
      ['DIM401', 'Métrologie dimensionnelle', 'M1', 'MS1', 'UEF1', 6, 3, 'Présentiel', 22.5, 0, 30, 0, 1],
      ['ACC401', 'Accréditation ISO/IEC 17025', 'M1', 'MS1', 'UEF1', 5, 2, 'Présentiel', 22.5, 22.5, 0, 0, 4],
      ['MSP401', 'Maîtrise statistique des procédés', 'M1', 'MS1', 'UEM1', 5, 2, 'Présentiel', 22.5, 15, 15, 0, 9],
      ['LEG501', 'Métrologie légale', 'M2', 'MS3', 'UEF1', 5, 2, 'Présentiel', 22.5, 15, 0, 0, 2],
      ['AUD501', 'Audit qualité et certification', 'M2', 'MS3', 'UEF1', 5, 2, 'Hybride', 22.5, 22.5, 0, 0, 4],
      ['MCB501', 'Métrologie en chimie et biologie', 'M2', 'MS3', 'UEF2', 6, 3, 'Présentiel', 22.5, 0, 22.5, 0, 7],
    ],
    GIM: [
      ['GMA101', 'Mathématiques 1', 'L1', 'S1', 'UEF1', 6, 3, 'Présentiel', 22.5, 22.5, 0, 0, 4],
      ['DES101', 'Dessin technique', 'L1', 'S1', 'UEM1', 4, 2, 'Présentiel', 15, 0, 22.5, 0, 2],
      ['MAI201', 'Maintenance industrielle', 'L2', 'S3', 'UEF1', 6, 3, 'Présentiel', 22.5, 15, 15, 0, 1],
      ['FIA201', 'Fiabilité des équipements', 'L2', 'S3', 'UEF1', 5, 2, 'Présentiel', 22.5, 22.5, 0, 0, 5],
      ['GPR301', 'Gestion de production', 'L3', 'S5', 'UEF1', 6, 3, 'Présentiel', 22.5, 22.5, 0, 0, 2],
      ['AUT301', 'Automatismes industriels', 'L3', 'S5', 'UEF2', 5, 2, 'Présentiel', 22.5, 0, 22.5, 0, 3],
      ['SDF401', 'Sûreté de fonctionnement', 'M1', 'MS1', 'UEF1', 6, 3, 'Présentiel', 22.5, 22.5, 0, 0, 5],
      ['LOG401', 'Logistique industrielle', 'M1', 'MS1', 'UEM1', 5, 2, 'Hybride', 22.5, 15, 0, 0, 6],
    ],
  };
  Object.entries(MODS).forEach(([dep, list]) => list.forEach((m) => {
    S.modules.push({
      id: m[0], code: m[0], deptId: dep, intitule: m[1], niveau: m[2], semestre: m[3], ue: m[4], credits: m[5], coef: m[6], mode: m[7],
      cm: m[8], td: m[9], tp: m[10], atelier: m[11], responsableId: `ENS-${dep}-${String(m[12]).padStart(2, '0')}`, actif: 'Oui', mutualise: m[0] === 'MAT101' ? 'Oui' : 'Non', observations: '',
    });
  }));

  /* ---------- Étudiants : cohorte 2025-2026 puis promotion ---------- */
  const COUNTS = { MMQ: { L1: 38, L2: 32, L3: 28, M1: 22, M2: 19 }, GIM: { L1: 26, L2: 22, L3: 18, M1: 14 } };
  let mat = 0;
  const newStudent = (dep, yearPrefix) => {
    const p = person(); mat++;
    const e = { id: 'ETU' + mat, matricule: `${yearPrefix}${String(3400000 + mat * 37).padStart(8, '0')}`, nom: p.nom, prenom: p.prenom, genre: p.genre,
      dateNaissance: `${rint(2000, 2007)}-${String(rint(1, 12)).padStart(2, '0')}-${String(rint(1, 28)).padStart(2, '0')}`, lieuNaissance: pick(['Sétif', 'Bordj Bou Arréridj', 'Béjaïa', 'M’Sila', 'Jijel', 'Batna', 'Mila']),
      email: '', telephone: '', deptId: dep, source: 'PROGRES' };
    S.etudiants.push(e); return e;
  };
  const decide = () => {
    const r = R();
    if (r < 0.55) return 'Admis'; if (r < 0.70) return 'Admis avec dette'; if (r < 0.85) return 'Ajourné';
    if (r < 0.875) return 'Exclu'; if (r < 0.915) return 'Abandon'; if (r < 0.945) return 'Congé académique';
    if (r < 0.96) return 'Transfert hors ISTA'; return 'Admis';
  };
  const mention = (m) => (m >= 16 ? 'Très bien' : m >= 14 ? 'Bien' : m >= 12 ? 'Assez bien' : m >= 10 ? 'Passable' : '');
  let ins = 0;
  const addIns = (o) => { S.inscriptions.push(Object.assign({ id: 'INS' + (++ins) }, o)); };
  S.depts.forEach((dp) => {
    dp.niveaux.forEach((niv) => {
      const n = COUNTS[dp.id][niv];
      for (let i = 0; i < n; i++) {
        const e = newStudent(dp.id, '2025');
        const d = decide();
        const moy = d === 'Admis' ? 10 + R() * 7 : d === 'Admis avec dette' ? 9 + R() * 1.5 : d === 'Ajourné' ? 5 + R() * 4 : d === 'Exclu' ? 3 + R() * 3 : null;
        const final = niv === 'L3' || niv === 'M2';
        addIns({ etudiantId: e.id, anneeId: '2025-2026', deptId: dp.id, niveau: niv, groupe: (niv === 'L1' || niv === 'L2') ? (i % 2 ? 'G2' : 'G1') : 'G1',
          statut: d === 'Congé académique' ? 'Congé académique' : 'Actif', decision: d, moyenne: moy == null ? null : Math.round(moy * 100) / 100,
          dettes: d === 'Admis avec dette' ? rint(1, 2) : 0, diplome: final ? (d === 'Admis' ? 'OUI' : 'Ajourné') : 'Pas concerné',
          mention: d === 'Admis' ? mention(moy) : '', situation: '', observation: '' });
      }
    });
    // un doublon de matricule, comme dans l'historique réel
    const first = S.inscriptions.find((x) => x.deptId === dp.id && x.anneeId === '2025-2026');
    addIns(Object.assign({}, first, { decision: 'Doublon', observation: 'Ligne en double dans l’export', moyenne: null, mention: '' }));
  });

  /* Promotion automatique 2025-2026 → 2026-2027 (même logique que l'outil de l'application) */
  const NEXT = { L1: 'L2', L2: 'L3', L3: null, M1: 'M2', M2: null };
  const prev = S.inscriptions.filter((x) => x.anneeId === '2025-2026' && x.decision !== 'Doublon');
  prev.forEach((p) => {
    let niveau = null; let statut = 'Actif'; let dettes = 0;
    if (p.decision === 'Admis' || p.decision === 'Admis avec dette') {
      niveau = NEXT[p.niveau]; dettes = p.dettes;
      if (!niveau && p.decision === 'Admis avec dette') niveau = p.niveau; // dette de fin de cycle : réinscription
      if (!niveau && p.niveau === 'L3' && chance(0.6)) {
        const dpObj = S.depts.find((d) => d.id === p.deptId);
        if (dpObj.niveaux.includes('M1')) niveau = 'M1';
      }
    } else if (p.decision === 'Ajourné') niveau = p.niveau;
    else if (p.decision === 'Congé académique') { niveau = p.niveau; statut = 'Réintégré'; }
    if (!niveau) return;
    addIns({ etudiantId: p.etudiantId, anneeId: '2026-2027', deptId: p.deptId, niveau, groupe: 'G1', statut, decision: 'En instance', moyenne: null, dettes,
      diplome: 'Pas concerné', mention: '', situation: '', observation: p.decision === 'Ajourné' ? 'Redoublant' : '' });
  });
  // Nouveaux inscrits (PROGRES) en L1, et quelques entrants externes en M1
  S.depts.forEach((dp) => {
    const nL1 = dp.id === 'MMQ' ? 34 : 24;
    for (let i = 0; i < nL1; i++) {
      const e = newStudent(dp.id, '2026');
      addIns({ etudiantId: e.id, anneeId: '2026-2027', deptId: dp.id, niveau: 'L1', groupe: 'G1', statut: 'Actif', decision: 'En instance', moyenne: null, dettes: 0, diplome: 'Pas concerné', mention: '', situation: '', observation: 'Nouvel inscrit' });
    }
    for (let i = 0; i < 3; i++) {
      const e = newStudent(dp.id, '2026');
      addIns({ etudiantId: e.id, anneeId: '2026-2027', deptId: dp.id, niveau: 'M1', groupe: 'G1', statut: 'Transféré vers ISTA', decision: 'En instance', moyenne: null, dettes: 0, diplome: 'Pas concerné', mention: '', situation: '', observation: 'Entrant externe' });
    }
  });
  // groupes équilibrés
  ['MMQ', 'GIM'].forEach((dep) => ['L1', 'L2'].forEach((niv) => {
    S.inscriptions.filter((x) => x.anneeId === '2026-2027' && x.deptId === dep && x.niveau === niv).forEach((x, i) => { x.groupe = i % 2 ? 'G2' : 'G1'; });
  }));

  /* ---------- Entreprises (fictives) ---------- */
  const ENT = [
    ['Atlas Métrologie SARL', "Laboratoire d'étalonnage", 'Privé', 'Sétif', 'Signée', '2024-03-10', '2027-03-09', 'Très satisfaisante', true],
    ['Hodna Essais et Contrôles', "Laboratoire d'essais", 'Privé', "M'Sila", 'Signée', '2023-11-02', '2026-11-01', 'Satisfaisante', true],
    ['Tassili Agro-Industries', 'Agroalimentaire', 'Privé', 'Béjaïa', 'Signée', '2025-01-15', '2028-01-14', 'Satisfaisante', false],
    ['Numidia Énergie Services', 'Énergie', 'Mixte', 'Annaba', 'Signée', '2022-06-01', '2025-05-31', 'Moyenne', false],
    ['Cirta Pharma', 'Pharmaceutique', 'Privé', 'Constantine', 'Signée', '2025-09-20', '2028-09-19', 'Très satisfaisante', true],
    ['Mitidja Mécanique de précision', 'Mécanique', 'Privé', 'Blida', 'Signée', '2024-10-05', '2027-10-04', 'Satisfaisante', false],
    ['Organisme régional de certification Est', 'Organisme de certification', 'Public', 'Sétif', 'Signée', '2023-02-12', '2026-12-20', 'Satisfaisante', true],
    ['Centre de recherche en instrumentation', 'Centre de recherche', 'Public', 'Alger', 'Signée', '2024-12-01', '2027-11-30', 'Très satisfaisante', true],
    ['Zibans Gaz Industriel', 'Pétrole et Gaz', 'Public', 'Biskra', 'Non signée', '', '', 'Non évaluée', false],
    ['Djurdjura Électronique', 'Électronique', 'Privé', 'Tizi Ouzou', 'Signée', '2025-04-22', '2028-04-21', 'Moyenne', false],
    ['Sahel Ciments', 'BTP', 'Mixte', 'Oran', 'Signée', '2021-05-10', '2024-05-09', 'Insuffisante', false],
    ['Hammadites Chimie', 'Chimie', 'Privé', 'Béjaïa', 'Signée', '2025-02-03', '2028-02-02', 'Satisfaisante', false],
    ['Clinique-laboratoire Ennour', 'Santé', 'Privé', 'Sétif', 'Non signée', '', '', 'Non évaluée', false],
    ['Direction de l’environnement (fictive)', 'Administration', 'Public', 'Sétif', 'Signée', '2025-10-01', '2028-09-30', 'Non évaluée', false],
  ];
  ENT.forEach((e, i) => {
    const code = 'ENT-' + String(i + 1).padStart(2, '0');
    const p = person();
    S.entreprises.push({ id: code, code, raison: e[0], secteur: e[1], domaine: e[1], statut: e[2], adresse: `Zone industrielle, lot ${rint(1, 90)}`, commune: e[3], wilaya: e[3],
      telephone: `0${rint(21, 49)} ${rint(10, 99)} ${rint(10, 99)} ${rint(10, 99)}`, email: `contact@${e[0].toLowerCase().replace(/[^a-z]/g, '').slice(0, 14)}-demo.dz`, site: '',
      responsable: `${p.prenom} ${p.nom}`, fonction: pick(['Directeur technique', 'Responsable qualité', 'Chef de laboratoire', 'DRH']), contactRH: '', encadreur: '',
      convention: e[4], dateSignature: e[5], dateExpiration: e[6], satisfaction: e[7], recrute: i % 3 === 0 ? 'Oui' : 'Non', nbRecrutes: i % 3 === 0 ? rint(1, 4) : 0,
      strategique: e[8] ? 'Oui' : 'Non', statutPartenaire: e[4] === 'Signée' && e[6] && e[6] < '2026-10-28' ? 'Inactif' : 'Actif', observations: '' });
  });
  const entActives = S.entreprises.filter((e) => e.convention === 'Signée' && e.dateExpiration >= '2026-10-28');

  /* ---------- Stages ---------- */
  let stg = 0;
  const DUR = { 'Initiation': 4, 'Immersion': 8, 'Fin de cycle': 12 };
  const ensOf = (dep) => S.enseignants.filter((x) => x.deptId === dep && x.encadreur === 'Oui');
  // historique 2025-2026 : stages de fin de cycle validés
  S.inscriptions.filter((x) => x.anneeId === '2025-2026' && (x.niveau === 'L3' || x.niveau === 'M2') && x.decision === 'Admis').forEach((x) => {
    const ent = pick(S.entreprises.filter((e) => e.convention === 'Signée'));
    const deb = '2026-02-15';
    S.stages.push({ id: 'STG' + (++stg), etudiantId: x.etudiantId, deptId: x.deptId, anneeId: '2025-2026', niveau: x.niveau, type: 'Fin de cycle', numero: 1, entrepriseId: ent.id,
      statut: 'Validé', debut: deb, fin: add(deb, 12 * 7), convention: 'Oui', encadreurId: pick(ensOf(x.deptId)).id, encadreurEntreprise: ent.responsable,
      rapport: 'Oui', soutenance: 'Oui', note: Math.round((11 + R() * 6.5) * 4) / 4, validation: 'Oui', dateValidation: '2026-06-28', observation: '' });
  });
  // 2026-2027 : un stage par étudiant concerné
  const MAP = SETTINGS_DEFAULT.stageParNiveau;
  S.inscriptions.filter((x) => x.anneeId === '2026-2027' && MAP[x.niveau]).forEach((x) => {
    const type = MAP[x.niveau];
    const fin = type === 'Fin de cycle';
    const r = R();
    let statut = fin ? (r < 0.38 ? 'Placé' : r < 0.62 ? 'Recherche en cours' : 'Non planifié') : (r < 0.12 ? 'Placé' : 'Non planifié');
    const s = { id: 'STG' + (++stg), etudiantId: x.etudiantId, deptId: x.deptId, anneeId: '2026-2027', niveau: x.niveau, type, numero: 1, entrepriseId: '', statut,
      debut: '', fin: '', convention: 'Non', encadreurId: '', encadreurEntreprise: '', rapport: 'Non', soutenance: 'Non', note: null, validation: '', dateValidation: '', observation: '' };
    if (statut === 'Placé') {
      const ent = pick(entActives);
      s.entrepriseId = ent.id; s.convention = chance(0.85) ? 'Oui' : 'Non'; s.encadreurId = pick(ensOf(x.deptId)).id; s.encadreurEntreprise = ent.responsable;
      s.debut = fin ? '2027-02-14' : type === 'Immersion' ? '2027-06-27' : '2027-06-27';
      s.fin = add(s.debut, DUR[type] * 7);
      if (chance(0.08)) { s.fin = add(s.debut, (DUR[type] - 2) * 7); s.observation = 'Durée réduite demandée par l’entreprise'; }
    } else if (statut === 'Recherche en cours') {
      s.encadreurId = chance(0.5) ? pick(ensOf(x.deptId)).id : '';
    }
    S.stages.push(s);
  });

  /* ---------- Séances (réponses au formulaire, S1 à date) ---------- */
  const LIMITE = '2026-10-28';
  const SLOTS = ['08:00', '09:40', '11:20', '13:10', '14:50'];
  const effectifs = {};
  S.inscriptions.filter((x) => x.anneeId === '2026-2027').forEach((x) => {
    const k = x.deptId + x.niveau; effectifs[k] = (effectifs[k] || 0) + 1;
  });
  const slow = { INC301: 0.55, CAP201: 0.6, GPR301: 0.6 };
  const late = { 'ENS-MMQ-09': 0.45, 'ENS-GIM-03': 0.3 };
  const absent = { 'ENS-MMQ-07': 0.25 };
  const notStarted = ['MSP401', 'LOG401'];
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const toHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  let sid = 0;
  const odd = (sem) => ['S1', 'S3', 'S5', 'MS1', 'MS3'].includes(sem);
  S.modules.filter((m) => odd(m.semestre) && !notStarted.includes(m.code)).forEach((m, mi) => {
    const kinds = []; if (m.cm) kinds.push('Cours'); if (m.td) kinds.push('TD'); if (m.tp) kinds.push('TP'); if (!kinds.length) kinds.push('TP');
    const perWeek = Math.min(2, kinds.length);
    const expected = perWeek * 14;
    let av = 0;
    const eff = effectifs[m.deptId + m.niveau] || 25;
    for (let w = 0; w < 5; w++) {
      const ws = add('2026-09-27', 7 * w);
      for (let k = 0; k < perWeek; k++) {
        const type = k === 0 ? kinds[0] : kinds[1 + (w % (kinds.length - 1 || 1))] || kinds[kinds.length - 1];
        const dayOff = [0, 1, 2, 3, 4, 6][(mi + k * 2 + w) % 6];
        const date = add(ws, dayOff);
        if (date > LIMITE) continue;
        const slot = SLOTS[(mi + k) % SLOTS.length];
        const groupe = type === 'Cours' ? 'Section' : ((w + k) % 2 ? 'G2' : 'G1');
        const total = type === 'Cours' ? eff : Math.ceil(eff / 2);
        const ens = m.responsableId;
        let statut = 'Réalisée'; let motif = '';
        if (date === '2026-10-14') { statut = 'Non réalisée'; motif = 'Fermeture exceptionnelle'; }
        else if (absent[ens] && chance(absent[ens])) { statut = 'Non réalisée'; motif = 'Absence enseignant'; }
        else if (chance(0.05)) { statut = 'Non réalisée'; motif = pick(['Salle indisponible', 'Panne de matériel', 'Absence des étudiants']); }
        else if (chance(0.08)) { statut = 'Partiellement réalisée'; motif = pick(['Panne de matériel', 'Activité institutionnelle', 'Autre']); }
        const pm = toMin(slot);
        let delay = 0;
        if (statut !== 'Non réalisée') {
          const lp = late[ens] || 0.12;
          if (chance(lp)) delay = rint(5, late[ens] ? 25 : 12);
        }
        const debut = statut === 'Non réalisée' ? '' : toHHMM(pm + delay);
        const dureeMin = statut === 'Partiellement réalisée' ? 45 + rint(0, 3) * 5 : 90 - delay;
        const finH = statut === 'Non réalisée' ? '' : toHHMM(pm + delay + dureeMin);
        const heures = statut === 'Non réalisée' ? 0 : Math.round((dureeMin / 60) * 100) / 100;
        if (statut !== 'Non réalisée') {
          const inc = (100 / expected) * (slow[m.code] || 1) * (0.75 + R() * 0.5) * (statut === 'Partiellement réalisée' ? 0.5 : 1);
          av = Math.min(100, av + inc);
        }
        const abs = statut === 'Non réalisée' ? 0 : Math.min(total, Math.round(total * (0.02 + R() * (m.niveau === 'L1' ? 0.2 : 0.12))));
        S.seances.push({ id: 'SEA' + (++sid), anneeId: '2026-2027', deptId: m.deptId, enseignantId: ens, moduleId: m.id, type, mode: m.mode === 'Hybride' && chance(0.4) ? 'En ligne' : 'Présentielle',
          recuperation: 'Non', date, heurePrevue: slot, salle: type === 'TP' ? `Labo ${rint(1, 4)}` : `Salle ${rint(101, 118)}`, groupe, niveau: m.niveau, debutReel: debut, finReel: finH,
          statut, motif, chapitre: statut === 'Non réalisée' ? '' : `Chapitre ${Math.max(1, Math.ceil(av / 20))}`, avancement: Math.round(av), heures, effectif: total, absents: abs,
          observations: '', horodatage: `${date}T${toHHMM(pm + 180)}`, auteur: ens, source: 'Google Form' });
      }
    }
  });
  // Récupérations du samedi 24/10 pour une partie des séances perdues le 14/10
  S.seances.filter((s) => s.date === '2026-10-14').slice(0, 6).forEach((s) => {
    const m = S.modules.find((x) => x.id === s.moduleId);
    const lastAv = Math.max(0, ...S.seances.filter((x) => x.moduleId === s.moduleId && x.date < '2026-10-24' && x.statut !== 'Non réalisée').map((x) => x.avancement));
    S.seances.push(Object.assign({}, s, { id: 'SEA' + (++sid), recuperation: 'Oui', date: '2026-10-24', heurePrevue: '09:40', debutReel: '09:40', finReel: '11:10', statut: 'Réalisée', motif: '',
      chapitre: 'Récupération du 14/10', avancement: lastAv, heures: 1.5, absents: Math.round(s.effectif * 0.18), horodatage: '2026-10-24T13:00', observations: 'Récupération intempéries', mode: m.mode === 'Hybride' ? 'En ligne' : 'Présentielle' }));
  });
  // Avancement cumulé croissant dans l'ordre chronologique de chaque module
  const chrono = (a, b) => (a.date + a.heurePrevue).localeCompare(b.date + b.heurePrevue);
  S.modules.forEach((m) => {
    const ss = S.seances.filter((s) => s.moduleId === m.id && s.statut !== 'Non réalisée').sort(chrono);
    const vals = ss.map((s) => s.avancement).sort((a, b) => a - b);
    ss.forEach((s, i) => { s.avancement = vals[i]; });
    S.seances.filter((s) => s.moduleId === m.id && s.statut === 'Non réalisée').forEach((s) => { s.avancement = ''; });
  });
  // Anomalie importée du formulaire : avancement déclaré en baisse
  const anom = S.seances.filter((s) => s.moduleId === 'MET101' && s.statut === 'Réalisée').sort(chrono);
  if (anom.length > 3) { const a = anom[anom.length - 2]; a.avancement = Math.max(0, anom[anom.length - 3].avancement - 6); a.observations = 'Valeur reprise telle quelle du formulaire'; }
  S.seances.sort((a, b) => (a.date + a.heurePrevue).localeCompare(b.date + b.heurePrevue));

  /* ---------- Utilisateurs (démo) ---------- */
  S.users = [
    { id: 'U1', nom: 'Directeur de l’institut', role: 'directeur', deptId: '', enseignantId: '' },
    { id: 'U2', nom: 'Cheffe du département MMQ', role: 'chef', deptId: 'MMQ', enseignantId: '' },
    { id: 'U3', nom: 'Chef du département GIM', role: 'chef', deptId: 'GIM', enseignantId: '' },
    { id: 'U4', nom: 'Service de scolarité', role: 'scolarite', deptId: 'MMQ', enseignantId: '' },
    { id: 'U5', nom: 'Enseignant (ENS-MMQ-01)', role: 'enseignant', deptId: 'MMQ', enseignantId: 'ENS-MMQ-01' },
    { id: 'U6', nom: 'Responsable des stages', role: 'stages', deptId: 'MMQ', enseignantId: '' },
    { id: 'U7', nom: 'Responsable qualité', role: 'qualite', deptId: '', enseignantId: '' },
    { id: 'U8', nom: 'Administrateur', role: 'admin', deptId: '', enseignantId: '' },
  ];
  S.imports.push({ id: 'LOT1', source: 'PROGRES', date: '2026-09-22T10:12', utilisateur: 'Service de scolarité', lus: 64, crees: 64, rejetes: 0, rapport: [] });
  S.imports.push({ id: 'LOT2', source: 'Google Form', date: '2026-10-28T08:00', utilisateur: 'Cheffe du département MMQ', lus: S.seances.length, crees: S.seances.length, rejetes: 0, rapport: [] });
  S.audit.push({ t: '2026-10-28T08:00', user: 'Système', action: 'Initialisation', entite: 'Jeu de démonstration', detail: 'Données fictives générées' });
  return S;
}
