# CMS
- [x] Tables, accès RLS, profils, rôles.
- [x] Connexion et administration protégée.
- [x] Pages/articles, éditeur riche, médias, menus, paramètres, site public.
- [x] Médiathèque publique : bucket `media` confirmé public dans Supabase.
- [x] Premier administrateur naykor@hotmail.fr : compte confirmé, rôle admin attribué.

# Site public Le Châtelet
- [x] Design public (accueil, chambres, fiches, domaine, contact), menus et paramètres.
- [x] Photos fournies ajoutées à la médiathèque, textes fournis publiés.
- [x] Formulaire de contact enregistré, visible dans /admin/messages, notification au propriétaire du projet.
- [ ] Vidéo d'accueil : la propriétaire l'ajoute dans Paramètres.
- [ ] Tarifs par nuit des 3 chambres : à saisir dans Pages, sur chaque fiche chambre (sans tarif : « Tarif sur demande », calendrier masqué).
- [ ] Coordonnées (adresse, téléphone, e-mail) : en attente de réponse.
- [ ] Vérifier les écrans d'administration modifiés (galerie, paramètres d'accueil, messages, planning, réservations, comptabilité) avec une session connectée.

# Réservation directe
- [x] Tables réservations et dates bloquées, tarif/capacité/lien Airbnb par chambre, règles 30 % / 70 % et anti-chevauchement.
- [x] Module public (fiches chambres et /reserver) : calendrier des disponibilités, voyageurs, calcul total/acompte/solde, bouton Airbnb.
- [x] Admin : Planning, Réservations & paiements, Comptabilité & URSSAF (export CSV).
- [ ] Paiement en ligne de l'acompte (Stripe Checkout) : en attente de l'accord de la propriétaire (« Pas maintenant »). En attendant, le bouton envoie une demande de dates via la page Contact.
- [ ] Liens Airbnb : à saisir par la propriétaire (fiche chambre ou Paramètres → Réservation).
