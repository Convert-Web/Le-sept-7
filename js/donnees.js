/* =====================================================================
   LE SEPT 7 · Réglages du restaurant + carte
   C'est le seul fichier à modifier au quotidien (prix, horaires, plats).
   ===================================================================== */

(function () {
  /* Viandes au choix, comme sur la carte */
  const VIANDES = ['Kebab', 'Tandoori', 'Curry', 'Escalope', 'Steak', 'Tenders', 'Nuggets', 'Merguez', 'Cordon bleu'];
  const VIANDES_RIZ = ['Kebab', 'Tandoori', 'Curry', 'Escalope', 'Steak', 'Tenders', 'Nuggets', 'Cordon bleu'];
  const SAUCES = ['Andalouse', 'Biggy', 'Blanche', 'Ketchup', 'Mayonnaise', 'Samouraï', 'Chili thaï', 'Harissa'];
  const CANETTES = ['Coca-Cola', 'Pepsi', 'Sprite', '7UP'];
  const BOUTEILLES = ['Pepsi', 'Oasis'];
  const MAX_SAUCES = 'C’est le maximum : 2 sauces. Pour en prendre une autre, enlevez-en une.';

  window.SEPT7 = {

    /* ---------- Réglages ---------- */
    reglages: {
      nom: 'Le Sept 7',
      adresse: '72 rue Jean Jaurès',
      codePostal: '77130',
      ville: 'Montereau-Fault-Yonne',
      telephone: '01 75 15 41 28',       // téléphone du restaurant
      telephoneIntl: '+33175154128',     // le même au format international
      /* Numéro qui reçoit les commandes sur WhatsApp (format international, sans +) */
      whatsapp: '33763676191',
      /* Livraison à domicile et au bureau : le client écrit son adresse dans le panier */
      livraison: { frais: 'Frais de livraison en plus, selon la distance.' },
      googleMaps: 'https://www.google.com/maps/search/?api=1&query=Le+Sept+7+72+rue+Jean+Jaur%C3%A8s+77130+Montereau-Fault-Yonne',
      titresRestaurant: ['Ticket Restaurant'],

      /* Horaires : 0 = dimanche … 6 = samedi. Plusieurs créneaux possibles : [['11:00','14:30'],['18:00','23:00']]. '24:00' = minuit */
      horaires: {
        0: [['11:00', '24:00']],
        1: [['11:00', '24:00']],
        2: [['11:00', '24:00']],
        3: [['11:00', '24:00']],
        4: [['11:00', '24:00']],
        5: [['11:00', '24:00']],
        6: [['11:00', '24:00']],
      },
      delaiPreparation: 20,              // minutes, pour la première heure proposée dans le panier
      apercu: true,                      // APERÇU : bandeau + commande par téléphone seulement (false = site normal)

      /* Mesure d'audience GoatCounter (gratuite, sans cookie). Vide = aucune mesure. */
      analytics: { goatcounter: '' },
    },

    /* Boisson comprise dans un menu */
    boissonsMenu: CANETTES,
    /* Formule « menu » : le plat avec frites et boisson 33 cl (prix « Menu » de la carte) */
    formule: { seul: 'Seul', seulDetail: 'Le plat seul', menu: 'Menu', menuDetail: 'frites + boisson 33 cl', court: 'en menu', bouton: 'Passer en menu' },

    /* ---------- Choix proposés dans la fiche d'un plat ----------
       liste : un choix obligatoire (ou « nombre » choix exactement)
       liste + max : entre « nombre » (1 par défaut) et « max » choix (ex. 1 ou 2 sauces)
       facultatif : choix libres (avec « max » : pas plus de « max ») ; prix : chaque choix ajoute son prix
       erreur : message s'il n'y a rien de choisi ; maxAtteint : phrase affichée une fois le maximum atteint
       pluriel : mot du panier et de WhatsApp quand il y a plusieurs choix ; autre : bouton « Autre » avec un champ */
    choix: {
      viande:    { titre: 'Votre viande', etiquette: 'Viande', liste: VIANDES },
      viandes2:  { titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 2 },
      viandes3:  { titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 3 },
      viandes4:  { titre: 'Vos 4 viandes', etiquette: 'Viandes', liste: VIANDES, nombre: 4 },
      viandeRiz:   { titre: 'Votre viande', etiquette: 'Viande', liste: VIANDES_RIZ },
      viandesRiz2: { titre: 'Vos 2 viandes', etiquette: 'Viandes', liste: VIANDES_RIZ, nombre: 2 },
      viandesRiz3: { titre: 'Vos 3 viandes', etiquette: 'Viandes', liste: VIANDES_RIZ, nombre: 3 },
      sauce:     { titre: 'Vos sauces', etiquette: 'Sauce', pluriel: 'Sauces', liste: SAUCES, max: 2,
                   erreur: 'Choisissez au moins une sauce.', maxAtteint: MAX_SAUCES },
      sauceLibre: { titre: 'Vos sauces', etiquette: 'Sauce', pluriel: 'Sauces', liste: SAUCES, max: 2, facultatif: true, maxAtteint: MAX_SAUCES },
      gratine:   { titre: 'Gratiné', etiquette: 'Option', liste: [{ nom: 'Gratiné', prix: 2.5 }], facultatif: true },
      suppTacos: { titre: 'Suppléments', etiquette: 'Suppléments', facultatif: true, liste: [
        { nom: 'Bacon', prix: 1 }, { nom: 'Lardons', prix: 1 }, { nom: 'Cheddar', prix: 0.5 }, { nom: 'Raclette', prix: 0.5 },
        { nom: 'Fromage râpé', prix: 0.5 }, { nom: 'Champignons', prix: 0.5 }, { nom: 'Galette de pomme de terre', prix: 0.5 },
        { nom: 'Crème fraîche', prix: 0.5 }, { nom: 'Œuf', prix: 0.5 }] },
      fritesRiz: { titre: 'Frites', etiquette: 'Supplément', liste: [{ nom: 'Frites en plus', prix: 0.5 }], facultatif: true },
      poulet:    { titre: 'Votre poulet', etiquette: 'Poulet', liste: ['Tandoori', 'Curry', 'Escalope', 'Tenders', 'Nuggets'] },
      special:   { titre: 'Votre viande', etiquette: 'Viande', liste: ['Viande marinée', 'Escalope nature', 'Steak 180 g'] },
      bouteilleFamille: { titre: 'Votre boisson 1,5 L', etiquette: 'Boisson', liste: BOUTEILLES, autre: 'Écrivez la boisson voulue' },
      boissonKids: { titre: 'Sa boisson', etiquette: 'Boisson', liste: CANETTES },
      canette:   { titre: 'Votre canette', etiquette: 'Boisson', liste: CANETTES, autre: 'Écrivez la boisson voulue' },
      bouteille: { titre: 'Votre bouteille', etiquette: 'Boisson', liste: BOUTEILLES, autre: 'Écrivez la boisson voulue' },
    },

    /* ---------- Rayons (ordre d'affichage) ----------
       court : nom du bouton en haut de la carte · fond : 'jaune' pour les rayons du volet jaune de la carte, sinon noir */
    categories: [
      { id: 'burgers',   nom: 'Burgers',             photo: 'double-big-burger', accroche: 'Seuls, ou en menu avec frites et boisson 33 cl.' },
      { id: 'sandwichs', nom: 'Sandwichs',           photo: 'kebab',             accroche: 'Vos sauces au choix, 2 au plus. Seuls ou en menu.' },
      { id: 'tacos',     nom: 'Tacos',               photo: 'tacos-xl',          accroche: 'De 1 à 4 viandes, sauces au choix. Gratiné : + 2,50 €.' },
      { id: 'paninis',   nom: 'Paninis et four',     court: 'Paninis', photo: 'panini-viande',     accroche: 'Les paninis à 5,50 € et les sandwichs au four.', fond: 'jaune' },
      { id: 'chickens',  nom: 'Chickens',            photo: 'tenders',           accroche: 'Tenders, nuggets et wings, seuls ou en menu.', fond: 'jaune' },
      { id: 'famille',   nom: 'Menus famille',       court: 'Famille', photo: 'famille',           accroche: 'Wings, frites et une boisson 1,5 L, pour toute la tablée.', fond: 'jaune' },
      { id: 'tex-mex',   nom: 'Tex-Mex',             photo: 'onion-rings',       accroche: 'À grignoter, en petite ou en grande portion.', fond: 'jaune' },
      { id: 'riz',       nom: 'Riz thaï',            photo: 'riz-thai',          accroche: 'Riz blanc, sauce thaï maison, oignons frits, viande et sauce au choix.' },
      { id: 'assiettes', nom: 'Assiettes et salade', court: 'Assiettes', photo: 'assiette-1',        accroche: 'Riz basmati, salade et vos viandes. Et la salade César.' },
      { id: 'kids',      nom: 'Menu Kids',           court: 'Kids', photo: 'kids-cheese',       accroche: 'Avec frites et boisson 33 cl.', fond: 'jaune' },
      { id: 'desserts',  nom: 'Desserts',            photo: 'tiramisu',          accroche: 'Le tiramisu ou la tarte au Daim, à 3 € chacun.', fond: 'jaune' },
      { id: 'boissons',  nom: 'Boissons',            photo: 'canette',           accroche: 'En canette de 33 cl, ou en bouteille de 1,5 L pour partager.', fond: 'jaune' },
    ],

    /* ---------- Produits ----------
       prix : prix seul · menu : prix en menu · choix : questions de la fiche (voir plus haut)
       tailles : portions au choix, chacune avec son prix (et son prix en menu)
       menuDetail : ce que contient le menu, s'il change pour ce plat · photo : assets/img/plats/<nom> */
    produits: [
      // Burgers
      { id: '540',           cat: 'burgers', nom: '540+',            desc: '3 steaks 180 g, œuf, 3 fromages, 1 galette de pomme de terre.', prix: 11.00, menu: 12.50, photo: 'double-big-plus' },
      { id: '180',           cat: 'burgers', nom: '180',             desc: '1 steak 180 g, 2 fromages.', prix: 7.00, menu: 8.50, photo: 'big-burger' },
      { id: '360',           cat: 'burgers', nom: '360',             desc: '2 steaks 180 g, 2 fromages.', prix: 8.00, menu: 9.50, photo: 'double-big-burger' },
      { id: 'chicken-burger', cat: 'burgers', nom: 'Chicken Burger', desc: 'Chicken pané, fromage.', prix: 5.50, menu: 7.00, photo: 'chicken-burger' },
      { id: 'zinger',        cat: 'burgers', nom: 'Le Zinger',       desc: 'Poulet façon tenders, fromage.', prix: 6.00, menu: 7.50, photo: 'zinger-burger' },
      { id: 'zinger-tacos',  cat: 'burgers', nom: 'Le Zinger Tacos', desc: 'Tortilla, poulet façon tenders, bacon de dinde, 1 steak de 45 g, 1 galette de pomme de terre, fromage.', prix: 7.50, menu: 9.00, photo: 'zinger-rolo' },
      { id: 'cheese',        cat: 'burgers', nom: 'Cheese',          desc: 'Steak 45 g, fromage.', prix: 3.50, menu: 6.00, photo: 'cheese' },
      { id: 'double-cheese', cat: 'burgers', nom: 'Double Cheese',   desc: '2 steaks 45 g, 2 fromages.', prix: 6.00, menu: 7.50, photo: 'double-cheese' },
      { id: 'bacon-burger',  cat: 'burgers', nom: 'Bacon Burger',    desc: '2 steaks 45 g, bacon de dinde, 2 fromages.', prix: 6.50, menu: 8.00, photo: 'bacon-burger' },
      { id: 'batata',        cat: 'burgers', nom: 'La Batata',       desc: 'Galette de pomme de terre, œuf, fromage.', prix: 4.50, menu: 6.00, photo: 'batata' },
      { id: 'toast-double',  cat: 'burgers', nom: 'Toast Double',    desc: '3 pains de mie, 3 steaks 45 g, bacon de dinde, 2 fromages.', prix: 7.00, menu: 8.50, photo: 'toast' },
      { id: 'croque',        cat: 'burgers', nom: 'Croque Monsieur', desc: 'Pain de mie, gruyère râpé, 2 tranches de jambon.', prix: 4.50, menu: 6.00, photo: 'croque-monsieur' },
      { id: 'maison-poulet', cat: 'burgers', nom: 'Burger maison poulet', desc: 'Morceaux de poulet panés, cheddar, raclette, sauce.', prix: 7.50, menu: 9.90, menuDetail: 'potatoes + boisson 33 cl', tags: ['nouveau'], photo: 'maison-poulet' },
      { id: 'maison-boeuf',  cat: 'burgers', nom: 'Burger maison bœuf',   desc: 'Bœuf 150 g, cheddar, raclette, sauce.', prix: 8.50, menu: 11.00, menuDetail: 'potatoes + boisson 33 cl', tags: ['nouveau'], photo: 'maison-boeuf' },

      // Sandwichs
      { id: 'kebab',        cat: 'sandwichs', nom: 'Kebab',        desc: 'Viande de poulet kebab.', prix: 6.50, menu: 8.00, choix: ['sauceLibre'], photo: 'kebab' },
      { id: 'steak',        cat: 'sandwichs', nom: 'Steak',        desc: '2 steaks 45 g, fromage.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'kefta' },
      { id: 'red-tikka',    cat: 'sandwichs', nom: 'Red Tikka',    desc: 'Morceaux de poulet, sauce tandoori, fromage.', prix: 6.50, menu: 8.00, choix: ['sauceLibre'], photo: 'paprika' },
      { id: 'yellow-tikka', cat: 'sandwichs', nom: 'Yellow Tikka', desc: 'Morceaux de poulet marinés, fromage.', prix: 6.50, menu: 8.00, choix: ['sauceLibre'], photo: 'chicken-curry' },
      { id: 'montagnard',   cat: 'sandwichs', nom: 'Montagnard',   desc: 'Pain buns, 3 steaks 45 g, lardons, galette de pomme de terre, bacon de dinde, crème fraîche, fromage râpé.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'agneau' },
      { id: 'campagnard',   cat: 'sandwichs', nom: 'Campagnard',   desc: 'Pain buns, escalope de poulet, lardons, bacon de dinde, galette de pomme de terre, crème fraîche, fromage râpé.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'boursin' },
      { id: 'savoureux',    cat: 'sandwichs', nom: 'Savoureux',    desc: 'Escalope de poulet, crème fraîche, fromage râpé, champignons.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'shempa' },
      { id: 'chickennos',   cat: 'sandwichs', nom: 'Chickennos',   desc: 'Escalope de poulet, sauce relevée, œuf.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'americain' },
      { id: 'le-sept-7',    cat: 'sandwichs', nom: 'Le Sept 7',    desc: 'Escalope de poulet, bacon de dinde, sauce boursin, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'mixte' },
      { id: 'cordon-bleu',  cat: 'sandwichs', nom: 'Cordon Bleu',  desc: 'Cordon bleu, fromage.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'cordon-bleu' },
      { id: 'double-croc',  cat: 'sandwichs', nom: 'Double Croc',  desc: '2 steaks 45 g, cordon bleu, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'double-croc' },
      { id: 'savoyard',     cat: 'sandwichs', nom: 'Savoyard',     desc: '3 steaks 45 g en morceaux, bacon de dinde, boursin.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'special' },
      { id: 'triplex',      cat: 'sandwichs', nom: 'Triplex',      desc: '3 steaks 45 g, bacon de dinde, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'kefta' },
      { id: 'normand',      cat: 'sandwichs', nom: 'Normand',      desc: 'Pain buns, 3 steaks 45 g, galette de pomme de terre, œuf, bacon de dinde, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'forma' },
      { id: 'mega-buns',    cat: 'sandwichs', nom: 'Mega Bun’s',   desc: 'Pain buns, 4 steaks 45 g, bacon de dinde, 2 fromages.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'double-croc' },
      { id: 'le-special',   cat: 'sandwichs', nom: 'Le Spécial',   desc: 'Tortilla, viande marinée au choix, escalope nature ou steak 180 g, oignons frits, boursin, cordon bleu en morceaux.', prix: 7.50, menu: 9.00, choix: ['special', 'sauceLibre'], photo: 'wrap' },

      // Tacos
      { id: 'tacos-1', cat: 'tacos', nom: 'Tacos 1 viande',  desc: '1 viande et vos sauces au choix. Gratiné : + 2,50 €.', prix: 6.50, menu: 8.00, choix: ['viande', 'sauce', 'gratine', 'suppTacos'], photo: 'tacos-l' },
      { id: 'tacos-2', cat: 'tacos', nom: 'Tacos 2 viandes', desc: '2 viandes et vos sauces au choix. Gratiné : + 2,50 €.', prix: 8.00, menu: 9.50, choix: ['viandes2', 'sauce', 'gratine', 'suppTacos'], photo: 'tacos-xl' },
      { id: 'tacos-3', cat: 'tacos', nom: 'Tacos 3 viandes', desc: '3 viandes et vos sauces au choix. Gratiné : + 2,50 €.', prix: 9.00, menu: 10.50, choix: ['viandes3', 'sauce', 'gratine', 'suppTacos'], photo: 'tacos-xl' },
      { id: 'tacos-4', cat: 'tacos', nom: 'Tacos 4 viandes', desc: '4 viandes et vos sauces au choix. Gratiné : + 2,50 €.', prix: 10.00, menu: 11.50, choix: ['viandes4', 'sauce', 'gratine', 'suppTacos'], photo: 'tacos-xl' },

      // Paninis et sandwichs au four
      { id: 'panini-poulet',  cat: 'paninis', nom: 'Panini poulet',         desc: 'Pain panini, poulet au choix, mozzarella.', prix: 5.50, menu: 7.00, choix: ['poulet', 'sauceLibre'], photo: 'panini-poulet' },
      { id: 'panini-hachee',  cat: 'paninis', nom: 'Panini viande hachée',  desc: 'Pain panini, viande hachée, mozzarella.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'panini-viande' },
      { id: 'panini-kebab',   cat: 'paninis', nom: 'Panini kebab',          desc: 'Pain panini, viande kebab, mozzarella.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'panini-kebab' },
      { id: 'panini-fromages', cat: 'paninis', nom: 'Panini 3 fromages',    desc: 'Pain panini aux 3 fromages.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'panini-fromage' },
      { id: 'panini-bacon',   cat: 'paninis', nom: 'Panini bacon',          desc: 'Pain panini, bacon, mozzarella.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'panini-bacon' },
      { id: 'four-1',         cat: 'paninis', nom: 'Sandwich au four 1 viande',  desc: '1 viande au choix.', prix: 8.00, menu: 9.50, choix: ['viande', 'sauceLibre'], photo: 'sans-photo' },
      { id: 'four-2',         cat: 'paninis', nom: 'Sandwich au four 2 viandes', desc: '2 viandes au choix.', prix: 9.00, menu: 10.50, choix: ['viandes2', 'sauceLibre'], photo: 'sans-photo' },

      // Chickens
      { id: 'tenders', cat: 'chickens', nom: 'Tenders', desc: '3, 6 ou 10 pièces.', photo: 'tenders',
        tailles: [{ nom: '3 pièces', prix: 4.50, menu: 6.00 }, { nom: '6 pièces', prix: 8.00, menu: 9.50 }, { nom: '10 pièces', prix: 11.50, menu: 13.00 }] },
      { id: 'nuggets', cat: 'chickens', nom: 'Nuggets', desc: '6, 12 ou 18 pièces.', photo: 'nuggets',
        tailles: [{ nom: '6 pièces', prix: 4.50, menu: 6.00 }, { nom: '12 pièces', prix: 6.50, menu: 8.00 }, { nom: '18 pièces', prix: 9.50, menu: 11.00 }] },
      { id: 'wings',   cat: 'chickens', nom: 'Wings',   desc: '5, 10 ou 20 pièces.', photo: 'wings',
        tailles: [{ nom: '5 pièces', prix: 4.50, menu: 6.00 }, { nom: '10 pièces', prix: 8.00, menu: 9.50 }, { nom: '20 pièces', prix: 13.50, menu: 15.00 }] },

      // Menus famille
      { id: 'famille-1', cat: 'famille', nom: 'Menu famille 01', desc: '25 wings, 3 frites, 1 boisson 1,5 L.', prix: 22.50, choix: ['bouteilleFamille'], photo: 'famille' },
      { id: 'famille-2', cat: 'famille', nom: 'Menu famille 02', desc: '20 wings, 8 tenders, 3 frites, 1 boisson 1,5 L.', prix: 26.50, choix: ['bouteilleFamille'], photo: 'famille' },
      { id: 'famille-3', cat: 'famille', nom: 'Menu famille 03', desc: '30 wings, 6 nuggets, 10 tenders, 4 frites, 1 boisson 1,5 L.', prix: 39.50, choix: ['bouteilleFamille'], photo: 'famille' },

      // Tex-Mex
      { id: 'mozzarella-sticks', cat: 'tex-mex', nom: 'Mozzarella sticks', desc: '6 ou 12 pièces.', photo: 'sans-photo',
        tailles: [{ nom: '6 pièces', prix: 4.50 }, { nom: '12 pièces', prix: 8.00 }] },
      { id: 'onion-rings', cat: 'tex-mex', nom: 'Onion rings', desc: '10 ou 20 pièces.', photo: 'onion-rings',
        tailles: [{ nom: '10 pièces', prix: 4.50 }, { nom: '20 pièces', prix: 10.00 }] },
      { id: 'jalapenos', cat: 'tex-mex', nom: 'Jalapeños', desc: '6 ou 12 pièces.', photo: 'jalapenos',
        tailles: [{ nom: '6 pièces', prix: 4.50 }, { nom: '12 pièces', prix: 8.00 }] },
      { id: 'camembert', cat: 'tex-mex', nom: 'Camembert', desc: '6 ou 12 pièces.', photo: 'camembert',
        tailles: [{ nom: '6 pièces', prix: 4.00 }, { nom: '12 pièces', prix: 7.50 }] },
      { id: 'nems', cat: 'tex-mex', nom: 'Nems au poulet', desc: '4 ou 8 pièces.', photo: 'sans-photo',
        tailles: [{ nom: '4 pièces', prix: 4.50 }, { nom: '8 pièces', prix: 8.50 }] },
      { id: 'samoussa', cat: 'tex-mex', nom: 'Samoussa', desc: '3 ou 6 pièces.', photo: 'sans-photo',
        tailles: [{ nom: '3 pièces', prix: 5.00 }, { nom: '6 pièces', prix: 9.00 }] },

      // Riz thaï
      { id: 'riz-1', cat: 'riz', nom: 'Riz thaï 1 viande',  desc: 'Riz blanc, sauce thaï maison, oignons frits, 1 viande et vos sauces au choix.', prix: 8.50, choix: ['viandeRiz', 'sauce', 'fritesRiz'], photo: 'riz-thai' },
      { id: 'riz-2', cat: 'riz', nom: 'Riz thaï 2 viandes', desc: 'Riz blanc, sauce thaï maison, oignons frits, 2 viandes et vos sauces au choix.', prix: 9.50, choix: ['viandesRiz2', 'sauce', 'fritesRiz'], photo: 'riz-thai' },
      { id: 'riz-3', cat: 'riz', nom: 'Riz thaï 3 viandes', desc: 'Riz blanc, sauce thaï maison, oignons frits, 3 viandes et vos sauces au choix.', prix: 10.50, choix: ['viandesRiz3', 'sauce', 'fritesRiz'], photo: 'riz-thai' },

      // Assiettes et salade
      { id: 'assiette-1', cat: 'assiettes', nom: 'Assiette Sept 1', desc: 'Riz basmati, salade, 1 viande au choix.', prix: 10.50, choix: ['viandeRiz'], photo: 'assiette-1' },
      { id: 'assiette-2', cat: 'assiettes', nom: 'Assiette Sept 2', desc: 'Riz basmati, salade, 2 viandes au choix.', prix: 12.00, choix: ['viandesRiz2'], photo: 'assiette-2' },
      { id: 'assiette-3', cat: 'assiettes', nom: 'Assiette Sept 3', desc: 'Riz basmati, salade, 3 viandes au choix.', prix: 13.00, choix: ['viandesRiz3'], photo: 'assiette-3' },
      { id: 'salade-cesar', cat: 'assiettes', nom: 'Salade César', desc: 'Salade, tomate, poulet frit, fromage râpé, maïs.', prix: 8.00, photo: 'salade-cesar' },

      // Menu Kids
      { id: 'kids-cheese',  cat: 'kids', nom: 'Kids cheese burger', desc: '1 cheese burger, frites et boisson 33 cl.', prix: 5.50, choix: ['boissonKids'], photo: 'kids-cheese' },
      { id: 'kids-nuggets', cat: 'kids', nom: 'Kids nuggets',       desc: '6 nuggets, frites et boisson 33 cl.', prix: 5.50, choix: ['boissonKids'], photo: 'kids-nuggets' },

      // Desserts
      { id: 'tiramisu',   cat: 'desserts', nom: 'Tiramisu',        desc: '', prix: 3.00, photo: 'tiramisu' },
      { id: 'tarte-daim', cat: 'desserts', nom: 'Tarte au Daim',   desc: '', prix: 3.00, photo: 'tarte-daim' },

      // Boissons
      { id: 'canette',    cat: 'boissons', nom: 'Canette 33 cl',   desc: 'Coca-Cola, Pepsi, Sprite ou 7UP.', prix: 1.30, choix: ['canette'], photo: 'canette' },
      { id: 'bouteille',  cat: 'boissons', nom: 'Bouteille 1,5 L', desc: 'Pepsi ou Oasis, pour partager.', prix: 3.00, choix: ['bouteille'], photo: 'bouteille' },
    ],

    /* Ce qui est proposé dans le panier quand il manque une boisson ou un dessert */
    suggestions: { boisson: ['canette', 'bouteille'], dessert: ['tiramisu', 'tarte-daim'] },
  };

  /* Prix affiché sur la carte pour un plat à plusieurs portions : celui de la plus petite */
  window.SEPT7.produits.forEach(p => {
    if (!p.tailles) return;
    p.prix = p.tailles[0].prix;
    if (p.tailles[0].menu) p.menu = p.tailles[0].menu;
  });
})();
