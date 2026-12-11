-- Données de démonstration.
-- Exécuté automatiquement par PostgreSQL (docker-entrypoint-initdb.d) uniquement
-- lors de la toute première création de la base de données, juste après db.sql
-- (les fichiers sont exécutés par ordre alphabétique : db.sql puis seed.sql).
-- Pour le rejouer, il faut supprimer le volume : docker compose down -v

-- Comptes de démonstration
INSERT INTO utilisateurs
  (nom_utilisateur, email, mot_de_passe_hash, statut, credits)
VALUES
  ('demo-joueur', 'joueur.demo@m9tcg.local', '$2b$10$uWXDSzG.Ij2gErVSwwgQl.Q23..Jyoc48IAbbeVMEVGlVHMj.TdWC', 'actif', 1000),
  ('demo-admin', 'admin.demo@m9tcg.local', '$2b$10$8HEhcGOoGh.LR6EAev7.y.sLy7AQ5TpAI/d/fTz2W896Y8FkwRopG', 'admin', 1000)
ON CONFLICT DO NOTHING;

-- Stats selon Combat.md : atk + hp = 2*mana/ratio (commune 1, rare 0.5, épique 0.33, légendaire 0.5),
-- moins 1 par point de capacité. Images : photos de Wikimedia Commons (licences libres) ; Nexus Prime est servie par le client.

-- Cartes par défaut (thème campus / Montréal), obtenues avec le drop commun
INSERT INTO carte
  (nom_carte, image, description, rarete, valeur, mana, health, damage, capacites)
VALUES
  ('Étudiant en retard', 'https://commons.wikimedia.org/wiki/Special:FilePath/Student_rushing_to_school.png?width=500', 'Il court vers son cours de 8 h. Il arrive quand même en retard.', 1, 25, 2, 1, 2, '{"haste":true}'),
  ('Pigeon du métro', 'https://commons.wikimedia.org/wiki/Special:FilePath/Pigeon_youngling_Brussels_metro.jpg?width=500', 'Il a payé son passage autant que toi. C''est-à-dire pas.', 1, 25, 2, 2, 1, '{"vol":true}'),
  ('Café de la cafétéria', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hot_Stopper_in_the_lid_of_a_paper_coffee_cup_with_a_cardboard_sleeve.jpeg?width=500', 'Amer, tiède, mais assez fort pour lire une page de plus.', 1, 25, 2, 2, 1, '{"pioche":1}'),
  ('Machine distributrice', 'https://commons.wikimedia.org/wiki/Special:FilePath/Snacks_in_vending_machine%2C_PatchWerk_Recording_Studios%2C_2007.jpg?width=500', 'Elle garde ton 2 $ en otage depuis 2019.', 1, 25, 2, 3, 1, '{}'),
  ('Prof de philo', 'https://commons.wikimedia.org/wiki/Special:FilePath/Le_Penseur_by_Rodin_(Kunsthalle_Bielefeld)_2014-04-10.JPG?width=500', 'Une seule question et ton adversaire doute de son existence.', 1, 25, 3, 3, 2, '{"intimidation":1}'),
  ('Concierge de nuit', 'https://commons.wikimedia.org/wiki/Special:FilePath/Janitor%27s_bucket_with_mop.jpg?width=500', 'Personne ne passe tant que le plancher n''est pas sec.', 1, 25, 3, 4, 1, '{"provocation":true}'),
  ('Rat de laboratoire', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sister_ratties_2.jpg?width=500', 'Il n''a jamais passé l''inspection sanitaire. Toi non plus, après sa morsure.', 1, 25, 4, 3, 4, '{"toxique":true}'),
  ('Cônes orange', 'https://commons.wikimedia.org/wiki/Special:FilePath/Montreal_construction%2C_2014.jpg?width=500', 'Montréal en compte plus que d''habitants. Impossible de les contourner.', 2, 50, 2, 6, 1, '{"provocation":true}'),
  ('Contrôleur du métro', 'https://commons.wikimedia.org/wiki/Special:FilePath/NSW_ticket_inspector.jpg?width=500', 'Ton titre de transport, s''il vous plaît.', 2, 50, 3, 7, 3, '{"provocation":true,"bouclier":1}'),
  ('Écureuil du Mont-Royal', 'https://commons.wikimedia.org/wiki/Special:FilePath/EasternGraySquirrel_GAm.jpg?width=500', 'Il saute de l''arbre, vole ton lunch et disparaît.', 2, 50, 3, 4, 6, '{"vol":true,"haste":true}'),
  ('Nid-de-poule', 'https://commons.wikimedia.org/wiki/Special:FilePath/Pothole_in_Villeray%2C_Montr%C3%A9al.jpg?width=500', 'Il avale les roues, les pneus et les espoirs.', 2, 50, 4, 9, 5, '{"intimidation":2}'),
  ('La Grosse Orange', 'https://commons.wikimedia.org/wiki/Special:FilePath/Orange_Julep_-_01.jpg?width=500', 'Quand elle s''allume en été, toute la ville reprend vie.', 3, 75, 5, 18, 9, '{"ralliement":2,"provocation":true}'),
  ('Hiver québécois', 'https://commons.wikimedia.org/wiki/Special:FilePath/Neige_Montreal.JPG?width=500', 'Six mois par année. Tout le monde perd des forces.', 3, 75, 5, 17, 10, '{"intimidation_de_masse":3}'),
  ('Prof sans examen final', 'https://commons.wikimedia.org/wiki/Special:FilePath/ADFA_Lecture_Theatres.jpg?width=500', 'Une légende de couloir. Personne ne l''a vu, tout le monde en parle.', 4, 100, 7, 14, 10, '{"ralliement":2,"pioche":1,"provocation":true}'),
  ('Nexus Prime', '/cartes/nexus-prime.png', 'Le gardien légendaire du réseau.', 4, 100, 10, 18, 14, '{"pioche":2,"inspiration":3,"intimidation":3}');

-- Cartes du booster Belle Province
INSERT INTO carte
  (nom_carte, image, description, rarete, valeur, mana, health, damage, capacites)
VALUES
  ('Hot-dog du lundi', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hot_dog_with_mustard.png?width=500', 'Disparaît en deux bouchées. Personne ne l''a vu arriver.', 1, 25, 2, 1, 2, '{"haste":true}'),
  ('Frites molles', 'https://commons.wikimedia.org/wiki/Special:FilePath/French_Fries.JPG?width=500', 'Personne ne les a commandées. Tout le monde les mange.', 1, 25, 1, 1, 1, '{}'),
  ('Sachet de ketchup', 'https://commons.wikimedia.org/wiki/Special:FilePath/Lots_of_Ketchup_Packets_(3409564283).jpg?width=500', 'Il explose toujours sur la chemise blanche de l''adversaire.', 1, 25, 2, 2, 1, '{"intimidation":1}'),
  ('Liqueur format géant', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hawaiian_Punch_Big_Gulp_(19746160128).jpg?width=500', 'Remplissage gratuit... de cartes.', 1, 25, 2, 2, 1, '{"pioche":1}'),
  ('Rabais étudiant', 'https://commons.wikimedia.org/wiki/Special:FilePath/Black_Weekend_20_percent_discount_poster_at_the_Sterenborg%2C_Winschoten_(2019)_02.jpg?width=500', 'Montre ta carte étudiante, ton allié gagne 10 %. Environ.', 1, 25, 2, 2, 1, '{"inspiration":1}'),
  ('Guédille au homard', 'https://commons.wikimedia.org/wiki/Special:FilePath/Lobster_roll_(3692349983).jpg?width=500', 'Simple, honnête, avec un peu trop de mayo.', 1, 25, 3, 3, 3, '{}'),
  ('Cuistot de nuit', 'https://commons.wikimedia.org/wiki/Special:FilePath/A_Breather_-_Summer_in_New_Orleans.jpg?width=500', 'Ouvert jusqu''à 3 h, comme sa patience.', 1, 25, 3, 4, 1, '{"provocation":true}'),
  ('Cornichon géant', 'https://commons.wikimedia.org/wiki/Special:FilePath/Pickle.jpg?width=500', 'Personne ne sait depuis quand il est dans le pot.', 2, 50, 2, 4, 3, '{"toxique":true}'),
  ('Steamé all-dressed', 'https://commons.wikimedia.org/wiki/Special:FilePath/Montreal_steamie_hotdog.jpg?width=500', 'Le pain vapeur absorbe tout. Même les coups.', 2, 50, 3, 6, 4, '{"bouclier":2}'),
  ('Poutine cochonne', 'https://commons.wikimedia.org/wiki/Special:FilePath/Food_at_WIkimanian_2017_02.jpg?width=500', 'Une fois que tu commences, tu ne peux plus te lever.', 2, 50, 4, 10, 4, '{"provocation":true,"bouclier":1}'),
  ('Club sandwich', 'https://commons.wikimedia.org/wiki/Special:FilePath/Classic_Club_Sandwich_and_Crispy_Fries.jpg?width=500', 'Trois étages : de quoi nourrir toute la gang.', 2, 50, 4, 9, 5, '{"ralliement":1,"provocation":true}'),
  ('Pizza all-dressed', 'https://commons.wikimedia.org/wiki/Special:FilePath/Pizza-3007395.jpg?width=500', 'Huit pointes, partage obligatoire.', 3, 75, 5, 16, 11, '{"ralliement":2,"pioche":1}'),
  ('Trio du midi', 'https://commons.wikimedia.org/wiki/Special:FilePath/In-N-Out_Burger_hamburger%2C_fries_and_soda.jpg?width=500', 'Burger, frites, boisson : tout le monde y trouve son compte.', 3, 75, 6, 19, 13, '{"pioche":2,"inspiration":2}'),
  ('Gérant de nuit', 'https://commons.wikimedia.org/wiki/Special:FilePath/DSC_7174_A_restaurant_team_lines_up_near_the_entrance_as_a_manager_addresses_them_with_a_decorated_Christmas_tree_glowing_in_the_background.jpg?width=500', '« On ferme dans cinq minutes ! » Tout le monde ralentit.', 4, 100, 7, 15, 9, '{"intimidation_de_masse":2,"pioche":1,"provocation":true}'),
  ('Poutine de 3 h du matin', 'https://commons.wikimedia.org/wiki/Special:FilePath/Poutine.JPG?width=500', 'Après le bar, elle te sauve la vie. Littéralement.', 4, 100, 8, 16, 10, '{"drain_de_vie":true,"provocation":true,"bouclier":2,"ralliement":2}');

-- Booster Belle Province : contient les cartes ci-dessus (liste construite par nom, indépendante des id)
INSERT INTO Packs
  (nom_pack, image_pack, description_pack, liste_carte, valeur)
values
  ('Belle pro moment', 'https://imgs.search.brave.com/AplNxDUoDF5PCln6JDPv-aEbINciPiMK9IOYTuqg4VA/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly9zdGF0/aWMud2l4c3RhdGlj/LmNvbS9tZWRpYS82/ZmU5ODNfN2FkMDNk/M2U1ZTM5NDg2ZTg4/N2Y5NDQwNWMxYjZj/ODB-bXYyLnBuZy92/MS9maWxsL3dfOTgw/LGhfNjUzLGFsX2Ms/cV85MCx1c21fMC42/Nl8xLjAwXzAuMDEs/ZW5jX2F2aWYscXVh/bGl0eV9hdXRvL2xv/Z28lMjBMYSUyMGJl/bGxlJTIwUHJvdmlu/Y2UlMjBBdXRoZXRp/cXVlLnBuZw',
  'You found me in a belle pro moment of my life',
  ARRAY(SELECT id_carte FROM carte WHERE nom_carte IN (
    'Hot-dog du lundi', 'Frites molles', 'Sachet de ketchup', 'Liqueur format géant', 'Rabais étudiant',
    'Guédille au homard', 'Cuistot de nuit', 'Cornichon géant', 'Steamé all-dressed', 'Poutine cochonne',
    'Club sandwich', 'Pizza all-dressed', 'Trio du midi', 'Gérant de nuit', 'Poutine de 3 h du matin'
  ) ORDER BY id_carte),
  10);

ON CONFLICT DO NOTHING;

-- insérer des cartes dans l'inventaire du joueur par défaut
INSERT INTO inventaire_carte VALUES
(1, 1, 1),
(1, 2, 2),
(1, 3, 3)
ON CONFLICT DO NOTHING;


-- ventes démo
INSERT INTO ventes
  (id_vendeur, id_carte, prix)
VALUES
  (1, 1, 69),
  (1, 1, 70),
  (1, 1, 71),
  (1, 1, 72),
  (1, 1, 73),
  (1, 1, 74)
ON CONFLICT DO NOTHING;
-- Deck public par défaut (id_utilisateur NULL) : 50 cartes du drop commun, utilisable par tous les joueurs
-- sans posséder les cartes. Il ne peut pas être modifié ni supprimé par l'API.
WITH deck_defaut AS (
  INSERT INTO deck (id_utilisateur, nom_deck, image)
  VALUES (NULL, 'Deck de départ', '')
  RETURNING id_deck
)
INSERT INTO deck_carte (id_deck, id_carte, quantite)
SELECT deck_defaut.id_deck, c.id_carte, q.quantite
FROM deck_defaut
CROSS JOIN (VALUES
  ('Étudiant en retard', 4), ('Pigeon du métro', 4), ('Café de la cafétéria', 4), ('Machine distributrice', 4),
  ('Prof de philo', 4), ('Concierge de nuit', 4), ('Rat de laboratoire', 4),
  ('Cônes orange', 3), ('Contrôleur du métro', 3), ('Écureuil du Mont-Royal', 3), ('Nid-de-poule', 3),
  ('La Grosse Orange', 3), ('Hiver québécois', 3),
  ('Prof sans examen final', 2), ('Nexus Prime', 2)
) AS q(nom_carte, quantite)
JOIN carte c ON c.nom_carte = q.nom_carte;
