// [English, French]. A unit test fails if either side is missing or the {placeholders} differ.
export const D = {
  brand: ['Admin Control Centre', 'Centre de contrôle'],
  skip: ['Skip to content', 'Aller au contenu'],
  search: ['Search events, orders, payouts, partners...', 'Chercher événements, commandes, versements...'],
  searchShort: ['Search', 'Rechercher'],
  pulse: ['Stripe & Interac Live', 'Stripe et Interac actifs'], pulseCities: ['{n} Cities', '{n} villes'],
  superAdmin: ['Super Admin', 'Super admin'], language: ['Language', 'Langue'],
  toLight: ['Switch to light mode', 'Passer au mode clair'], toDark: ['Switch to dark mode', 'Passer au mode sombre'],
  collapse: ['Collapse sidebar', 'Réduire le menu'], expand: ['Expand sidebar', 'Agrandir le menu'], menu: ['Open menu', 'Ouvrir le menu'],
  mainNav: ['Main navigation', 'Navigation principale'],
  sample: ['Sample data. Actions here do not touch real events or money.', 'Données d’exemple. Aucune action ici ne touche de vrais événements ni de l’argent réel.'],
  close: ['Close', 'Fermer'], cancel: ['Cancel', 'Annuler'], undo: ['Undo', 'Annuler'], viewAll: ['View all ({n})', 'Tout voir ({n})'], signOut: ['Sign out', 'Se déconnecter'], signedOut: ['Signed out.', 'Déconnexion effectuée.'],
  notifications: ['Notifications', 'Notifications'], unread: ['{n} unread', '{n} non lues'], markRead: ['Mark all as read', 'Tout marquer comme lu'], noNotif: ['Nothing needs you right now.', 'Rien ne requiert votre attention.'],
  nEvent: ['Flagged: {name}', 'Signalé : {name}'], nPayout: ['Payout waiting: {name}', 'Versement en attente : {name}'], nPartner: ['New ad to review: {name}', 'Nouvelle publicité à vérifier : {name}'], nTicket: ['Urgent ticket: {name}', 'Demande urgente : {name}'],

  overview: ['Overview', 'Vue d’ensemble'], moderation: ['Event Moderation', 'Modération'], payouts: ['Payouts & Transfers', 'Versements'], partners: ['Partner Ads', 'Publicités'],
  galleries: ['Photo Galleries', 'Galeries photos'], newsletter: ['Newsletter Builder', 'Créateur d’infolettre'], support: ['Support Tickets', 'Demandes de soutien'], users: ['Users & Organizers', 'Utilisateurs'], config: ['Settings', 'Paramètres'],
  perMo: ['$19/mo', '19 $/mois'],

  kGmv: ['Total GMV (CAD/USD)', 'Volume brut total (CAD/USD)'], thisWeek: ['{p} this week', '{p} cette semaine'], split: ['{a}% Stripe', '{a} % Stripe'], split2: ['{b}% Interac', '{b} % Interac'],
  kFee: ['Platform Net Fee', 'Frais nets de plateforme'], vsMonth: ['{p} vs last month', '{p} vs mois dernier'], avgFee: ['{r}% avg. platform fee', '{r} % de frais moyens'],
  kActive: ['Active Events', 'Événements actifs'], liveEvents: ['{n} Live Events', '{n} événements en ligne'], across: ['Across {n} Cities', 'Dans {n} villes'], waiting: ['{n} pending approval', '{n} en attente d’approbation'],
  kPartners: ['Active Partners ($19/mo)', 'Partenaires actifs (19 $/mois)'], advertisers: ['{n} Advertisers', '{n} annonceurs'], recurring: ['{m}/mo recurring', '{m}/mois récurrents'], newWeek: ['+{n} new this week', '+{n} cette semaine'],
  sparkAlt: ['Weekly gross sales, last nine weeks. Latest week {m}.', 'Ventes brutes hebdomadaires, neuf dernières semaines. Dernière semaine : {m}.'], weekOf: ['Week of {d}', 'Semaine du {d}'],

  qTitle: ['Live Events & AI Moderation Queue', 'Événements en ligne et modération IA'], qSub: ['Live Events • {n} Pending review', 'Événements en ligne • {n} à vérifier'],
  allCities: ['All Cities', 'Toutes les villes'], fPending: ['Pending Review', 'À vérifier'], fFlagged: ['Flagged', 'Signalés'], filter: ['Filter', 'Filtrer'],
  cEvent: ['Event Name', 'Événement'], cCity: ['City', 'Ville'], cCat: ['Category', 'Catégorie'], cStatus: ['Status', 'Statut'], cActions: ['Actions', 'Actions'],
  feature: ['Feature', 'Vedette'], unfeature: ['Unfeature', 'Retirer'], review: ['Review', 'Vérifier'],
  featureHint: ['Only live events can be featured', 'Seuls les événements en ligne peuvent être en vedette'],
  s_auto: ['Auto-Published', 'Publié auto.'], s_needs_fr: ['Needs FR Translation', 'Traduction FR requise'], s_featured: ['Featured', 'En vedette'], s_pending: ['Pending Review', 'À vérifier'], s_flagged: ['Flagged', 'Signalé'], s_published: ['Published', 'Publié'], s_unpublished: ['Unpublished', 'Dépublié'],
  emptyEvents: ['No events match this filter.', 'Aucun événement ne correspond à ce filtre.'],
  c_culture: ['Culture', 'Culture'], c_gala: ['Gala', 'Gala'], c_gospel: ['Gospel', 'Gospel'], c_party: ['Party', 'Fête'], c_food: ['Food', 'Cuisine'], c_business: ['Business', 'Affaires'],

  pTitle: ['Pending Payouts & Settlement (5-Day SLA)', 'Versements en attente (délai de 5 jours)'], pSub: ['Reconciliation Queue • Next payout batch in {h}h', 'File de rapprochement • Prochain lot dans {h} h'],
  cOrg: ['Organizer', 'Organisateur'], cAmount: ['Amount', 'Montant'], cMethod: ['Method', 'Mode'], cDue: ['Due', 'Échéance'],
  m_interac: ['Interac e-Transfer', 'Virement Interac'], m_stripe: ['Stripe Connect', 'Stripe Connect'],
  p_pending: ['Pending Approval', 'À approuver'], p_processing: ['Processing', 'En traitement'], p_ready: ['Ready to Release', 'Prêt à verser'], p_sla: ['Pending SLA', 'Délai en cours'], p_held: ['On Hold', 'Suspendu'],
  approvePayout: ['Approve Payout', 'Approuver'], hold: ['Hold', 'Suspendre'], release: ['Release hold', 'Lever'], inBatch: ['In progress', 'En cours'],
  pdTitle: ['Approve this payout?', 'Approuver ce versement?'], pdTo: ['To', 'Destinataire'], pdDest: ['Destination', 'Destination'], pdEvent: ['Event', 'Événement'], pdEnded: ['Event ends', 'Fin de l’événement'], pdDue: ['Due by', 'À verser avant le'],
  pcEnded: ['Event has ended', 'L’événement est terminé'], pcDest: ['Destination verified', 'Destination vérifiée'], pcDispute: ['No open disputes', 'Aucun litige ouvert'],
  pdEarly: ['This event has not happened yet. If it is cancelled after you pay, buyers must be refunded from your own funds.', 'Cet événement n’a pas encore eu lieu. S’il est annulé après le versement, les acheteurs devront être remboursés à même vos fonds.'],
  pdEarlyOk: ['I approve releasing this money before the event', 'J’approuve ce versement avant l’événement'],
  pdFirst: ['First event with this organizer. Your terms allow a 10% holdback for 30 days: {m}.', 'Premier événement avec cet organisateur. Vos conditions permettent une retenue de 10 % pendant 30 jours : {m}.'],
  pdGo: ['Approve {m}', 'Approuver {m}'], pdBusy: ['Approving...', 'Approbation...'],
  emptyPayouts: ['No payouts waiting.', 'Aucun versement en attente.'], pTotal: ['Awaiting a decision', 'En attente d’une décision'],

  aTitle: ['Partner Sponsorship Queue ($19/mo)', 'Commandites partenaires (19 $/mois)'], aSub: ['Reviewing local business ad placements', 'Vérification des publicités d’entreprises locales'],
  cBiz: ['Business', 'Entreprise'], cImp: ['Impressions', 'Impressions'], a_pending: ['Pending Review', 'À vérifier'], a_approved: ['Approved', 'Approuvé'],
  approve: ['Approve', 'Approuver'], preview: ['Preview', 'Aperçu'], viewLive: ['View Live', 'Voir en ligne'],
  t_restaurant: ['Restaurant', 'Restaurant'], t_beauty: ['Beauty', 'Beauté'], t_fashion: ['Fashion', 'Mode'], t_shipping: ['Shipping', 'Expédition'],
  pvTitle: ['How {name} appears', 'Aperçu de {name}'], pvSub: ['{city} placement', 'Emplacement : {city}'], pvPage: ['City event page', 'Page de la ville'], pvEmail: ['Photo-gallery email', 'Courriel de galerie photos'],
  pvCity: ['African events in {city}', 'Événements africains à {city}'], pvPartner: ['Local partner', 'Partenaire local'], pvVisit: ['Visit', 'Visiter'], pvPhotos: ['Your photos from {event} are ready', 'Vos photos de {event} sont prêtes'], pvOpen: ['Open the gallery', 'Ouvrir la galerie'], pvBy: ['This gallery is presented by', 'Cette galerie vous est présentée par'],
  slogan: ['Every African Event. One Platform.', 'Every African Event. One Platform.'], pvTickets: ['Tickets', 'Billets'],

  vTitle: ['City Ticket Sales Velocity', 'Ventes de billets par ville'], vSub: ['Gross sales distribution across North American markets', 'Répartition des ventes brutes sur les marchés nord-américains'], vNote: ['Bars compare face values. USD is not converted to CAD.', 'Les barres comparent les valeurs nominales. Les USD ne sont pas convertis en CAD.'],

  dSubmitted: ['Submitted {d}', 'Soumis le {d}'], dBi: ['Bilingual completeness', 'Contenu bilingue'], dPr: ['Pricing sanity check', 'Vérification des prix'], dComplete: ['{n}% complete', '{n} % complet'],
  f_title: ['Title', 'Titre'], f_desc: ['Description', 'Description'], f_venue: ['Venue and access', 'Lieu et accès'], f_refund: ['Refund policy', 'Remboursement'], yes: ['Present', 'Présent'], no: ['Missing', 'Manquant'],
  prCurrency: ['Currency matches the city', 'La devise correspond à la ville'], prPositive: ['Every tier has a price', 'Chaque catégorie a un prix'], prRange: ['Prices are in the usual range for this category', 'Les prix sont dans la fourchette habituelle'], prDoor: ['Door price is not below the advance price', 'Le prix à la porte n’est pas inférieur à la prévente'], prCapacity: ['Tickets fit the venue ({a} of {b})', 'Les billets respectent la capacité ({a} sur {b})'],
  prPass: ['Pass', 'Conforme'], prFail: ['Check', 'À vérifier'], prMid: ['Median {m}', 'Médiane {m}'],
  tierName: ['Ticket', 'Billet'], tierPrice: ['Price', 'Prix'], tierQty: ['Quantity', 'Quantité'], free: ['Free', 'Gratuit'],
  tr_early: ['Early bird', 'Prévente'], tr_general: ['General', 'Général'], tr_vip: ['VIP', 'VIP'], tr_couple: ['Couple', 'Couple'], tr_door: ['Door', 'À la porte'],
  flagArtist: ['Headliner is not named and the organizer is unverified. Possible fake concert.', 'L’artiste n’est pas nommé et l’organisateur n’est pas vérifié. Possible faux concert.'], flagMoney: ['Text asks guests to send money outside the platform.', 'Le texte demande d’envoyer de l’argent hors de la plateforme.'],
  needFr: ['Settings require complete French before an event goes live', 'Les paramètres exigent un contenu français complet avant la mise en ligne'],
  unpublish: ['Unpublish', 'Dépublier'], poster: ['Poster for {name}', 'Affiche de {name}'],

  tPublished: ['{name} is live.', '{name} est en ligne.'], tUnpublished: ['{name} is off the site.', '{name} n’est plus en ligne.'], tFeatured: ['{name} is featured.', '{name} est en vedette.'], tUnfeatured: ['{name} is no longer featured.', '{name} n’est plus en vedette.'],
  tPaid: ['{m} to {name} approved for the next batch.', '{m} à {name} : approuvé pour le prochain lot.'], tHeld: ['{name} payout is on hold.', 'Versement à {name} suspendu.'], tReleased: ['Hold lifted for {name}.', 'Suspension levée pour {name}.'],
  tPartner: ['{name} is approved and running.', '{name} est approuvé et diffusé.'], tGallery: ['{name} gallery updated.', 'Galerie {name} mise à jour.'], tTicket: ['Ticket {name} updated.', 'Demande {name} mise à jour.'], tUser: ['{name} updated.', '{name} mis à jour.'], tSaved: ['Setting saved.', 'Paramètre enregistré.'],
  tUndone: ['Change undone.', 'Modification annulée.'], tFail: ['That did not save. Nothing was changed. Try again.', 'Échec de l’enregistrement. Rien n’a été modifié. Réessayez.'],
  tPayFail: ['No confirmation came back for this payout. Reload and check its status before you try again.', 'Aucune confirmation reçue pour ce versement. Rechargez et vérifiez son statut avant de réessayer.'],

  g_published: ['Published', 'Publiée'], g_review: ['In review', 'À vérifier'], g_hidden: ['Hidden', 'Masquée'], gPhotos: ['{n} photos', '{n} photos'], gPublish: ['Publish', 'Publier'], gHide: ['Hide', 'Masquer'], gSponsor: ['Presented by {name}', 'Présentée par {name}'], gNoSponsor: ['No sponsor yet', 'Aucun commanditaire'],
  gRemoval: ['{n} removal requests', '{n} demandes de retrait'], gRemovalHint: ['Resolve removal requests before publishing', 'Traitez les demandes de retrait avant de publier'], gResolve: ['Remove photos', 'Retirer les photos'],
  galleriesSub: ['Albums are emailed to guests with the sponsor’s logo.', 'Les albums sont envoyés aux invités avec le logo du commanditaire.'],

  newsletterSub: ['Sends Thursdays at 9:00 a.m. Mountain time. Both languages are required.', 'Envoi le jeudi à 9 h, heure des Rocheuses. Les deux langues sont obligatoires.'],
  nlSubjEn: ['Subject (English)', 'Objet (anglais)'], nlSubjFr: ['Subject (French)', 'Objet (français)'], nlIntroEn: ['Opening line (English)', 'Introduction (anglais)'], nlIntroFr: ['Opening line (French)', 'Introduction (français)'], nlCity: ['Audience', 'Public'], nlEvents: ['Events to include', 'Événements à inclure'], nlSponsor: ['Sponsor', 'Commanditaire'], none: ['None', 'Aucun'],
  nlQueue: ['Queue for Thursday', 'Programmer pour jeudi'], nlQueued: ['Queued for {d}.', 'Programmée pour le {d}.'], nlNeed: ['Fill in both languages and pick at least one event.', 'Remplissez les deux langues et choisissez au moins un événement.'], nlPreview: ['Preview', 'Aperçu'], nlNoSubject: ['Your subject line', 'Votre objet'], nlEmptyEv: ['Events you pick appear here.', 'Les événements choisis s’affichent ici.'],

  tkOpen: ['Open', 'Ouvertes'], tkResolved: ['Resolved', 'Résolues'], cTicket: ['Ticket', 'Demande'], cFrom: ['From', 'De'], cPrio: ['Priority', 'Priorité'], cAge: ['Received', 'Reçu'], pr_high: ['High', 'Élevée'], pr_normal: ['Normal', 'Normale'], pr_low: ['Low', 'Faible'], open: ['Open', 'Ouvrir'],
  tkReply: ['Reply', 'Répondre'], tkReplyLabel: ['Your reply', 'Votre réponse'], tkResolve: ['Mark resolved', 'Marquer résolue'], tkReopen: ['Reopen', 'Rouvrir'], tkYou: ['You', 'Vous'], emptyTickets: ['No tickets here.', 'Aucune demande ici.'], hAgo: ['{n}h ago', 'il y a {n} h'], dAgo: ['{n}d ago', 'il y a {n} j'],

  uSearch: ['Search by name or city', 'Chercher par nom ou ville'], cName: ['Name', 'Nom'], cRole: ['Role', 'Rôle'], cEvents: ['Events', 'Événements'], cVerified: ['Verified', 'Vérifié'], all: ['All', 'Tous'], r_admin: ['Super admin', 'Super admin'], r_moderator: ['Moderator', 'Modérateur'], r_organizer: ['Organizer', 'Organisateur'], r_guest: ['Guest', 'Invité'],
  verify: ['Verify', 'Vérifier'], suspend: ['Suspend', 'Suspendre'], restore: ['Restore', 'Rétablir'], uVerified: ['Verified', 'Vérifié'], uUnverified: ['Not verified', 'Non vérifié'], uSuspended: ['Suspended', 'Suspendu'], emptyUsers: ['No one matches that search.', 'Personne ne correspond à cette recherche.'],

  setRules: ['Publishing and payouts', 'Publication et versements'], st_autoPublish: ['Auto-publish events that pass every check', 'Publier automatiquement les événements conformes'], st_holdFlagged: ['Keep flagged events off the site until reviewed', 'Garder les événements signalés hors ligne jusqu’à vérification'], st_requireFr: ['Require French before an event goes live', 'Exiger le français avant la mise en ligne'], st_payoutEmail: ['Email the organizer when a payout is approved', 'Aviser l’organisateur par courriel à l’approbation'],
  setTerms: ['Terms in force', 'Conditions en vigueur'], setSla: ['Payout deadline', 'Délai de versement'], setSlaV: ['{n} business days after the event', '{n} jours ouvrables après l’événement'], setHold: ['Holdback, first event', 'Retenue, premier événement'], setHoldV: ['Up to 10% for 30 days', 'Jusqu’à 10 % pendant 30 jours'], setFee: ['Platform fee', 'Frais de plateforme'],
  feeWarn: ['Your public terms promise organizers a 0% platform fee and written notice before any change. This dashboard reports {r}%. Settle that before you charge it.', 'Vos conditions publiques promettent 0 % de frais aux organisateurs et un avis écrit avant tout changement. Ce tableau affiche {r} %. Réglez cet écart avant de facturer.'],
  setLog: ['Activity this session', 'Activité de la session'], emptyLog: ['Approvals, holds and edits will be listed here.', 'Les approbations, suspensions et modifications s’afficheront ici.'],

  palPlaceholder: ['Search or jump to...', 'Chercher ou aller à...'], palEmpty: ['No results for “{q}”.', 'Aucun résultat pour « {q} ».'], palHelp: ['↑↓ to move, Enter to open, Esc to close', '↑↓ pour naviguer, Entrée pour ouvrir, Échap pour fermer'],
  k_page: ['Page', 'Page'], k_event: ['Event', 'Événement'], k_order: ['Order', 'Commande'], k_payout: ['Payout', 'Versement'], k_partner: ['Partner', 'Partenaire'], k_user: ['Account', 'Compte'], k_action: ['Action', 'Action'], switchLang: ['Passer au français', 'Switch to English'],
  oBuyer: ['Buyer', 'Acheteur'], oQty: ['Tickets', 'Billets'], oTotal: ['Total', 'Total'], o_paid: ['Paid', 'Payée'], o_unpaid: ['Awaiting payment', 'En attente de paiement'], o_refunded: ['Refunded', 'Remboursée'],

  gateTitle: ['Sign in to continue', 'Connectez-vous pour continuer'], gateText: ['This page is for PlugServices administrators. Sign in, then reload this page.', 'Cette page est réservée aux administrateurs de PlugServices. Connectez-vous, puis rechargez la page.'], gateGo: ['Go to sign in', 'Aller à la connexion'],
  errTitle: ['The dashboard did not load', 'Le tableau de bord n’a pas pu être chargé'], errText: ['Check your connection and try again.', 'Vérifiez votre connexion et réessayez.'], retry: ['Try again', 'Réessayer'], loading: ['Loading...', 'Chargement...']
};
let lang = 'en';
export const setLang = l => { lang = l === 'fr' ? 'fr' : 'en'; };
export const getLang = () => lang;
export function t(key, vars) {
  const s = D[key]?.[lang === 'fr' ? 1 : 0] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
}
/** Picks the current language from a {en, fr} value, falling back to the other one. */
export const pick = v => typeof v === 'string' ? v : v?.[lang] || v?.en || v?.fr || '';
