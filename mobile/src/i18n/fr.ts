// Copied (subset) from frontend/src/i18n/fr.ts. Keys marked "mobile" are new on mobile only.
export const fr = {
  common: {
    language: "Langue", logout: "Se déconnecter",
    demoData: "Données de démonstration", progress: "Progression", lastUpdate: "Dernière mise à jour",
    noData: "Pas encore de données", unread: "non lus",
    notifications: "Notifications", noNotifications: "Aucune nouvelle notification.", viewAll: "Voir tout",
    loading: "Chargement…", retry: "Réessayer", errorGeneric: "Une erreur est survenue.",
    mainNav: "Navigation principale",
    today: "Aujourd'hui", tomorrow: "Demain", yesterday: "Hier", // mobile
    switchTo: "Passer en arabe", // mobile (accessibility label of the language switch)
    restartRequired: "Fermez puis rouvrez l'application pour appliquer le sens d'écriture.", // mobile
  },
  nav: { home: "Accueil", children: "Mes enfants", notifications: "Notifications", appointments: "Rendez-vous" },
  status: {
    stable: "Stable", attention: "Attention requise", in_support: "En soutien",
    waiting_parent: "En attente d'une action du parent",
  },
  login: { greetSub: "Ravi de vous voir. Connectez-vous pour continuer.", greetEvening: "Bonsoir !", greetAfternoon: "Bon après-midi !", greetMorning: "Bonjour !",
    title: "Connexion", subtitle: "Accédez à votre espace ATHAR.", email: "Adresse e-mail", password: "Mot de passe",
    show: "Afficher le mot de passe", hide: "Masquer le mot de passe", forgot: "Mot de passe oublié ?",
    submit: "Se connecter", submitting: "Connexion…",
    emailRequired: "Saisissez votre adresse e-mail.", emailInvalid: "Adresse e-mail invalide.",
    passwordRequired: "Saisissez votre mot de passe.", invalid: "Adresse e-mail ou mot de passe incorrect.",
    unavailable: "Connexion indisponible : le service d'authentification n'est pas encore connecté. Aucun compte n'a été vérifié.",
    noRegistration: "Les comptes sont créés par votre établissement. Vous recevrez un e-mail d'activation pour choisir votre mot de passe.",
    tagline: "Chaque <k1>élève</k1> compte. Chaque <k2>parcours</k2> mérite un soutien.",
    demoTitle: "Aperçu visuel (démonstration)",
    demoText: "Cet aperçu n'utilise aucune authentification et n'affiche que des données fictives.",
    demoLink: "Ouvrir l'espace parent (démo)",
  },
  forgot: {
    unavailable: "Le service de réinitialisation n'est pas encore connecté. Aucune demande n'a été envoyée.",
  },
  parent: { greetingPrefix: "Bonjour", summary: "Résumé",
    greeting: "Bonjour {{name, bidi}}", welcomeText: "Voici un aperçu de la situation de vos enfants et des actions en attente.",
    seeChildren: "Voir mes enfants", myChildren: "Mes enfants", pendingActions: "Actions en attente",
    noPending: "Aucune action en attente.", upcoming: "Prochain rendez-vous", noAppointments: "Aucun rendez-vous prévu.",
    recent: "Activité récente", noActivity: "Aucune activité récente.",
    noChildren: "Aucun enfant n'est associé à votre compte. Contactez votre établissement.",
    roadmapApproved: "Parcours de soutien validé par l'équipe", roadmapNone: "Aucun parcours validé pour le moment",
    roleLabel: "Parent / tuteur", comingSoon: "Cette section sera disponible prochainement.",
    demoNotice: "Données de démonstration : aucune information réelle sur des élèves.",
    requested: "Demande en attente de réponse", confirmed: "Confirmé",
  },
  pendingKind: {
    questionnaire: "Compléter le questionnaire de {{child, bidi}}",
    information_request: "Information demandée par l'équipe pour {{child, bidi}}",
    appointment_reminder: "Rendez-vous à venir pour {{child, bidi}}",
  },
  notifKind: {
    report_available: "Nouveau rapport disponible pour {{child, bidi}}",
    roadmap_updated: "Le parcours de soutien de {{child, bidi}} a été mis à jour",
    team_message: "Nouveau message de l'équipe éducative ({{child, bidi}})",
  },
  activityKind: {
    action_completed: "Une action de soutien a été réalisée pour {{child, bidi}}",
    report_shared: "Un rapport a été partagé pour {{child, bidi}}",
    appointment_confirmed: "Un rendez-vous a été confirmé pour {{child, bidi}}",
  },
  staff: { teacher: "Enseignant(e)", supervisor: "Surveillant(e)", medical: "Personnel médical", social_counselor: "Conseiller social" },
};
export type Dict = typeof fr;
