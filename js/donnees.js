/* =====================================================================
   LE SEPT 7 · Réglages du restaurant + carte
   C'est le seul fichier à modifier au quotidien (prix, horaires, plats).
   ===================================================================== */

(function () {
  /* Viandes au choix, comme sur la carte */
  const VIANDES = ['Kebab', 'Tandoori', 'Curry', 'Escalope', 'Steak', 'Tenders', 'Nuggets', 'Merguez', 'Cordon bleu'];
  const VIANDES_RIZ = ['Kebab', 'Tandoori', 'Curry', 'Escalope', 'Steak', 'Tenders', 'Nuggets', 'Cordon bleu'];
  /* Sauces au choix */
  const SAUCES = ['Andalouse', 'Biggy', 'Blanche', 'Ketchup', 'Mayonnaise', 'Samouraï', 'Chili thaï', 'Harissa'];
  /* Boissons au choix */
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
      email: null,
      /* Livraison à domicile et au bureau : le client écrit son adresse dans le panier */
      livraison: { frais: 'Le prix de la livraison vous est donné en réponse à votre message.' },
      googleMaps: 'https://www.google.com/maps/search/?api=1&query=Le+Sept+7+72+rue+Jean+Jaur%C3%A8s+77130+Montereau-Fault-Yonne',
      titresRestaurant: ['Ticket Restaurant'],   // vide = le bloc n'est pas affiché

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
      diviseurPrix: 1,
      apercu: true,                      // APERÇU : bandeau + commande par téléphone seulement (false = site normal)

      /* Mesure d'audience GoatCounter (gratuite, sans cookie). Vide = aucune mesure. */
      analytics: { goatcounter: '' },
    },

    /* Boisson comprise dans un menu */
    boissonsMenu: CANETTES,
    /* Formule « menu » : le plat avec frites et boisson 33 cl (prix « Menu » de la carte) */
    formule: { seul: 'Seul', seulDetail: 'Le plat seul', menu: 'En menu', menuDetail: 'frites + boisson 33 cl', court: 'en menu', bouton: 'Passer en menu' },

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

    /* ---------- Catégories (ordre d'affichage) ---------- */
    categories: [
      { id: 'burgers',   nom: 'Burgers',   photo: 'p:double-big-plus', accroche: 'Seuls, ou en menu avec frites et boisson 33 cl.' },
      { id: 'sandwichs', nom: 'Sandwichs', photo: 'p:kebab',           accroche: 'Vos sauces au choix, 2 au plus. Seuls ou en menu.' },
      { id: 'tacos',     nom: 'Tacos',     photo: 'p:tacos-xl',        accroche: 'De 1 à 4 viandes, sauces au choix. Gratiné : + 2,50 €.' },
      { id: 'paninis',   nom: 'Paninis',   photo: 'p:panini-viande',   accroche: 'Les paninis à 5,50 € et les sandwichs au four.' },
      { id: 'chickens',  nom: 'Chickens',  photo: 'p:tenders',         accroche: 'Tenders, nuggets et wings, seuls ou en menu.' },
      { id: 'famille',   nom: 'Famille',   photo: 'p:famille',         accroche: 'Wings, frites et une boisson 1,5 L, pour toute la tablée.' },
      { id: 'tex-mex',   nom: 'Tex-Mex',   photo: 'p:onion-rings',     accroche: 'À grignoter, en petite ou en grande portion.' },
      { id: 'riz',       nom: 'Riz thaï',  photo: 'p:riz-thai',        accroche: 'Riz blanc, sauce thaï maison, oignons frits, viande et sauce au choix.' },
      { id: 'assiettes', nom: 'Assiettes', photo: 'p:assiette-1',      accroche: 'Riz basmati, salade et vos viandes. Et la salade César.' },
      { id: 'kids',      nom: 'Kids',      photo: 'p:kids-cheese',     accroche: 'Avec frites et boisson 33 cl.' },
      { id: 'desserts',  nom: 'Desserts',  photo: 'p:tiramisu',        accroche: 'Le tiramisu ou la tarte au Daim, à 3 € chacun.' },
      { id: 'boissons',  nom: 'Boissons',  photo: 'p:canette',         accroche: 'En canette de 33 cl, ou en bouteille de 1,5 L pour partager.' },
    ],

    /* ---------- Produits ----------
       prix : prix seul · menu : prix en menu · choix : questions de la fiche (voir plus haut)
       menuDetail : ce que contient le menu, s'il change pour ce plat · photo : 'p:<nom>' = assets/img/plats/<nom> */
    produits: [
      // Burgers
      { id: '540',           cat: 'burgers', nom: '540+',            desc: '3 steaks 180 g, œuf, 3 fromages, 1 galette de pomme de terre.', prix: 11.00, menu: 12.50, photo: 'p:double-big-plus' },
      { id: '180',           cat: 'burgers', nom: '180',             desc: '1 steak 180 g, 2 fromages.', prix: 7.00, menu: 8.50, photo: 'p:big-burger' },
      { id: '360',           cat: 'burgers', nom: '360',             desc: '2 steaks 180 g, 2 fromages.', prix: 8.00, menu: 9.50, photo: 'p:double-big-burger' },
      { id: 'chicken-burger', cat: 'burgers', nom: 'Chicken Burger', desc: 'Chicken pané, fromage.', prix: 5.50, menu: 7.00, photo: 'p:chicken-burger' },
      { id: 'zinger',        cat: 'burgers', nom: 'Le Zinger',       desc: 'Poulet façon tenders, fromage.', prix: 6.00, menu: 7.50, photo: 'p:zinger-burger' },
      { id: 'zinger-tacos',  cat: 'burgers', nom: 'Le Zinger Tacos', desc: 'Tortilla, poulet façon tenders, bacon de dinde, 1 steak de 45 g, 1 galette de pomme de terre, fromage.', prix: 7.50, menu: 9.00, photo: 'p:zinger-rolo' },
      { id: 'cheese',        cat: 'burgers', nom: 'Cheese',          desc: 'Steak 45 g, fromage.', prix: 3.50, menu: 6.00, photo: 'p:cheese' },
      { id: 'double-cheese', cat: 'burgers', nom: 'Double Cheese',   desc: '2 steaks 45 g, 2 fromages.', prix: 6.00, menu: 7.50, photo: 'p:double-cheese' },
      { id: 'bacon-burger',  cat: 'burgers', nom: 'Bacon Burger',    desc: '2 steaks 45 g, bacon de dinde, 2 fromages.', prix: 6.50, menu: 8.00, photo: 'p:bacon-burger' },
      { id: 'batata',        cat: 'burgers', nom: 'La Batata',       desc: 'Galette de pomme de terre, œuf, fromage.', prix: 4.50, menu: 6.00, photo: 'p:batata' },
      { id: 'toast-double',  cat: 'burgers', nom: 'Toast Double',    desc: '3 pains de mie, 3 steaks 45 g, bacon de dinde, 2 fromages.', prix: 7.00, menu: 8.50, photo: 'p:toast' },
      { id: 'croque',        cat: 'burgers', nom: 'Croque Monsieur', desc: 'Pain de mie, gruyère râpé, 2 tranches de jambon.', prix: 4.50, menu: 6.00, photo: 'p:croque-monsieur' },
      { id: 'maison-poulet', cat: 'burgers', nom: 'Burger maison poulet', desc: 'Morceaux de poulet panés, cheddar, raclette, sauce.', prix: 7.50, menu: 9.90, menuDetail: 'potatoes + boisson 33 cl', tags: ['nouveau'], photo: 'p:maison-poulet' },
      { id: 'maison-boeuf',  cat: 'burgers', nom: 'Burger maison bœuf',   desc: 'Bœuf 150 g, cheddar, raclette, sauce.', prix: 8.50, menu: 11.00, menuDetail: 'potatoes + boisson 33 cl', tags: ['nouveau'], photo: 'p:maison-boeuf' },

      // Sandwichs
      { id: 'kebab',        cat: 'sandwichs', nom: 'Kebab',        desc: 'Viande de poulet kebab.', prix: 6.50, menu: 8.00, choix: ['sauceLibre'], photo: 'p:kebab' },
      { id: 'steak',        cat: 'sandwichs', nom: 'Steak',        desc: '2 steaks 45 g, fromage.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'p:kefta' },
      { id: 'red-tikka',    cat: 'sandwichs', nom: 'Red Tikka',    desc: 'Morceaux de poulet, sauce tandoori, fromage.', prix: 6.50, menu: 8.00, choix: ['sauceLibre'], photo: 'p:paprika' },
      { id: 'yellow-tikka', cat: 'sandwichs', nom: 'Yellow Tikka', desc: 'Morceaux de poulet marinés, fromage.', prix: 6.50, menu: 8.00, choix: ['sauceLibre'], photo: 'p:chicken-curry' },
      { id: 'montagnard',   cat: 'sandwichs', nom: 'Montagnard',   desc: 'Pain buns, 3 steaks 45 g, lardons, galette de pomme de terre, bacon de dinde, crème fraîche, fromage râpé.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:agneau' },
      { id: 'campagnard',   cat: 'sandwichs', nom: 'Campagnard',   desc: 'Pain buns, escalope de poulet, lardons, bacon de dinde, galette de pomme de terre, crème fraîche, fromage râpé.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:boursin' },
      { id: 'savoureux',    cat: 'sandwichs', nom: 'Savoureux',    desc: 'Escalope de poulet, crème fraîche, fromage râpé, champignons.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:shempa' },
      { id: 'chickennos',   cat: 'sandwichs', nom: 'Chickennos',   desc: 'Escalope de poulet, sauce relevée, œuf.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:americain' },
      { id: 'le-sept-7',    cat: 'sandwichs', nom: 'Le Sept 7',    desc: 'Escalope de poulet, bacon de dinde, sauce boursin, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:mixte' },
      { id: 'cordon-bleu',  cat: 'sandwichs', nom: 'Cordon Bleu',  desc: 'Cordon bleu, fromage.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'p:cordon-bleu' },
      { id: 'double-croc',  cat: 'sandwichs', nom: 'Double Croc',  desc: '2 steaks 45 g, cordon bleu, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:double-croc' },
      { id: 'savoyard',     cat: 'sandwichs', nom: 'Savoyard',     desc: '3 steaks 45 g en morceaux, bacon de dinde, boursin.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:special' },
      { id: 'triplex',      cat: 'sandwichs', nom: 'Triplex',      desc: '3 steaks 45 g, bacon de dinde, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:kefta' },
      { id: 'normand',      cat: 'sandwichs', nom: 'Normand',      desc: 'Pain buns, 3 steaks 45 g, galette de pomme de terre, œuf, bacon de dinde, fromage.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:forma' },
      { id: 'mega-buns',    cat: 'sandwichs', nom: 'Mega Bun’s',   desc: 'Pain buns, 4 steaks 45 g, bacon de dinde, 2 fromages.', prix: 7.00, menu: 8.50, choix: ['sauceLibre'], photo: 'p:double-croc' },
      { id: 'le-special',   cat: 'sandwichs', nom: 'Le Spécial',   desc: 'Tortilla, viande marinée au choix, escalope nature ou steak 180 g, oignons frits, boursin, cordon bleu en morceaux.', prix: 7.50, menu: 9.00, choix: ['special', 'sauceLibre'], photo: 'p:wrap' },

      // Tacos
      { id: 'tacos-1', cat: 'tacos', nom: 'Tacos 1 viande',  desc: '1 viande et vos sauces au choix. Gratiné : + 2,50 €.', prix: 6.50, menu: 8.00, choix: ['viande', 'sauce', 'gratine', 'suppTacos'], photo: 'p:tacos-l' },
      { id: 'tacos-2', cat: 'tacos', nom: 'Tacos 2 viandes', desc: '2 viandes et vos sauces au choix. Gratiné : + 2,50 €.', prix: 8.00, menu: 9.50, choix: ['viandes2', 'sauce', 'gratine', 'suppTacos'], photo: 'p:tacos-xl' },
      { id: 'tacos-3', cat: 'tacos', nom: 'Tacos 3 viandes', desc: '3 viandes et vos sauces au choix. Gratiné : + 2,50 €.', prix: 9.00, menu: 10.50, choix: ['viandes3', 'sauce', 'gratine', 'suppTacos'], photo: 'p:tacos-xl' },
      { id: 'tacos-4', cat: 'tacos', nom: 'Tacos 4 viandes', desc: '4 viandes et vos sauces au choix. Gratiné : + 2,50 €.', prix: 10.00, menu: 11.50, choix: ['viandes4', 'sauce', 'gratine', 'suppTacos'], photo: 'p:tacos-xl' },

      // Paninis et sandwichs au four
      { id: 'panini-poulet',   cat: 'paninis', nom: 'Panini poulet',        desc: 'Pain panini, poulet au choix, mozzarella.', prix: 5.50, menu: 7.00, choix: ['poulet', 'sauceLibre'], photo: 'p:panini-poulet' },
      { id: 'panini-hachee',   cat: 'paninis', nom: 'Panini viande hachée', desc: 'Pain panini, viande hachée, mozzarella.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'p:panini-viande' },
      { id: 'panini-kebab',    cat: 'paninis', nom: 'Panini kebab',         desc: 'Pain panini, viande kebab, mozzarella.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'p:panini-kebab' },
      { id: 'panini-fromages', cat: 'paninis', nom: 'Panini 3 fromages',    desc: 'Pain panini aux 3 fromages.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'p:panini-fromage' },
      { id: 'panini-bacon',    cat: 'paninis', nom: 'Panini bacon',         desc: 'Pain panini, bacon, mozzarella.', prix: 5.50, menu: 7.00, choix: ['sauceLibre'], photo: 'p:panini-bacon' },
      { id: 'four-1',          cat: 'paninis', nom: 'Sandwich au four 1 viande',  desc: '1 viande au choix.', prix: 8.00, menu: 9.50, choix: ['viande', 'sauceLibre'], photo: 'p:sans-photo' },
      { id: 'four-2',          cat: 'paninis', nom: 'Sandwich au four 2 viandes', desc: '2 viandes au choix.', prix: 9.00, menu: 10.50, choix: ['viandes2', 'sauceLibre'], photo: 'p:sans-photo' },

      // Chickens
      { id: 'tenders-3',  cat: 'chickens', nom: 'Tenders 3 pièces',  desc: '3 tenders de poulet.', prix: 4.50, menu: 6.00, photo: 'p:tenders' },
      { id: 'tenders-6',  cat: 'chickens', nom: 'Tenders 6 pièces',  desc: '6 tenders de poulet.', prix: 8.00, menu: 9.50, photo: 'p:tenders' },
      { id: 'tenders-10', cat: 'chickens', nom: 'Tenders 10 pièces', desc: '10 tenders de poulet.', prix: 11.50, menu: 13.00, photo: 'p:tenders' },
      { id: 'nuggets-6',  cat: 'chickens', nom: 'Nuggets 6 pièces',  desc: '6 nuggets de poulet.', prix: 4.50, menu: 6.00, photo: 'p:nuggets' },
      { id: 'nuggets-12', cat: 'chickens', nom: 'Nuggets 12 pièces', desc: '12 nuggets de poulet.', prix: 6.50, menu: 8.00, photo: 'p:nuggets' },
      { id: 'nuggets-18', cat: 'chickens', nom: 'Nuggets 18 pièces', desc: '18 nuggets de poulet.', prix: 9.50, menu: 11.00, photo: 'p:nuggets' },
      { id: 'wings-5',    cat: 'chickens', nom: 'Wings 5 pièces',    desc: '5 ailes de poulet.', prix: 4.50, menu: 6.00, photo: 'p:wings' },
      { id: 'wings-10',   cat: 'chickens', nom: 'Wings 10 pièces',   desc: '10 ailes de poulet.', prix: 8.00, menu: 9.50, photo: 'p:wings' },
      { id: 'wings-20',   cat: 'chickens', nom: 'Wings 20 pièces',   desc: '20 ailes de poulet.', prix: 13.50, menu: 15.00, photo: 'p:wings' },

      // Menus famille
      { id: 'famille-1', cat: 'famille', nom: 'Menu famille 01', desc: '25 wings, 3 frites, 1 boisson 1,5 L.', prix: 22.50, choix: ['bouteilleFamille'], photo: 'p:famille' },
      { id: 'famille-2', cat: 'famille', nom: 'Menu famille 02', desc: '20 wings, 8 tenders, 3 frites, 1 boisson 1,5 L.', prix: 26.50, choix: ['bouteilleFamille'], photo: 'p:famille' },
      { id: 'famille-3', cat: 'famille', nom: 'Menu famille 03', desc: '30 wings, 6 nuggets, 10 tenders, 4 frites, 1 boisson 1,5 L.', prix: 39.50, choix: ['bouteilleFamille'], photo: 'p:famille' },

      // Tex-Mex
      { id: 'mozzarella-6',  cat: 'tex-mex', nom: 'Mozzarella sticks 6 pièces',  desc: '6 bâtonnets de mozzarella panés.', prix: 4.50, photo: 'p:sans-photo' },
      { id: 'mozzarella-12', cat: 'tex-mex', nom: 'Mozzarella sticks 12 pièces', desc: '12 bâtonnets de mozzarella panés.', prix: 8.00, photo: 'p:sans-photo' },
      { id: 'onion-10',      cat: 'tex-mex', nom: 'Onion rings 10 pièces',       desc: '10 rondelles d’oignon panées.', prix: 4.50, photo: 'p:onion-rings' },
      { id: 'onion-20',      cat: 'tex-mex', nom: 'Onion rings 20 pièces',       desc: '20 rondelles d’oignon panées.', prix: 10.00, photo: 'p:onion-rings' },
      { id: 'jalapenos-6',   cat: 'tex-mex', nom: 'Jalapeños 6 pièces',          desc: '6 jalapeños panés.', prix: 4.50, photo: 'p:jalapenos' },
      { id: 'jalapenos-12',  cat: 'tex-mex', nom: 'Jalapeños 12 pièces',         desc: '12 jalapeños panés.', prix: 8.00, photo: 'p:jalapenos' },
      { id: 'camembert-6',   cat: 'tex-mex', nom: 'Camembert 6 pièces',          desc: '6 bouchées de camembert panées.', prix: 4.00, photo: 'p:camembert' },
      { id: 'camembert-12',  cat: 'tex-mex', nom: 'Camembert 12 pièces',         desc: '12 bouchées de camembert panées.', prix: 7.50, photo: 'p:camembert' },
      { id: 'nems-4',        cat: 'tex-mex', nom: 'Nems au poulet 4 pièces',     desc: '4 nems au poulet.', prix: 4.50, photo: 'p:sans-photo' },
      { id: 'nems-8',        cat: 'tex-mex', nom: 'Nems au poulet 8 pièces',     desc: '8 nems au poulet.', prix: 8.50, photo: 'p:sans-photo' },
      { id: 'samoussa-3',    cat: 'tex-mex', nom: 'Samoussa 3 pièces',           desc: '3 samoussas.', prix: 5.00, photo: 'p:sans-photo' },
      { id: 'samoussa-6',    cat: 'tex-mex', nom: 'Samoussa 6 pièces',           desc: '6 samoussas.', prix: 9.00, photo: 'p:sans-photo' },

      // Riz thaï
      { id: 'riz-1', cat: 'riz', nom: 'Riz thaï 1 viande',  desc: 'Riz blanc, sauce thaï maison, oignons frits, 1 viande et vos sauces au choix.', prix: 8.50, choix: ['viandeRiz', 'sauce', 'fritesRiz'], photo: 'p:riz-thai' },
      { id: 'riz-2', cat: 'riz', nom: 'Riz thaï 2 viandes', desc: 'Riz blanc, sauce thaï maison, oignons frits, 2 viandes et vos sauces au choix.', prix: 9.50, choix: ['viandesRiz2', 'sauce', 'fritesRiz'], photo: 'p:riz-thai' },
      { id: 'riz-3', cat: 'riz', nom: 'Riz thaï 3 viandes', desc: 'Riz blanc, sauce thaï maison, oignons frits, 3 viandes et vos sauces au choix.', prix: 10.50, choix: ['viandesRiz3', 'sauce', 'fritesRiz'], photo: 'p:riz-thai' },

      // Assiettes et salade
      { id: 'assiette-1', cat: 'assiettes', nom: 'Assiette Sept 1', desc: 'Riz basmati, salade, 1 viande au choix.', prix: 10.50, choix: ['viandeRiz'], photo: 'p:assiette-1' },
      { id: 'assiette-2', cat: 'assiettes', nom: 'Assiette Sept 2', desc: 'Riz basmati, salade, 2 viandes au choix.', prix: 12.00, choix: ['viandesRiz2'], photo: 'p:assiette-2' },
      { id: 'assiette-3', cat: 'assiettes', nom: 'Assiette Sept 3', desc: 'Riz basmati, salade, 3 viandes au choix.', prix: 13.00, choix: ['viandesRiz3'], photo: 'p:assiette-3' },
      { id: 'salade-cesar', cat: 'assiettes', nom: 'Salade César', desc: 'Salade, tomate, poulet frit, fromage râpé, maïs.', prix: 8.00, photo: 'p:salade-cesar' },

      // Menu Kids
      { id: 'kids-cheese',  cat: 'kids', nom: 'Kids cheese burger', desc: '1 cheese burger, frites et boisson 33 cl.', prix: 5.50, choix: ['boissonKids'], photo: 'p:kids-cheese' },
      { id: 'kids-nuggets', cat: 'kids', nom: 'Kids nuggets',       desc: '6 nuggets, frites et boisson 33 cl.', prix: 5.50, choix: ['boissonKids'], photo: 'p:kids-nuggets' },

      // Desserts
      { id: 'tiramisu',   cat: 'desserts', nom: 'Tiramisu',      desc: 'Le pot.', prix: 3.00, photo: 'p:tiramisu' },
      { id: 'tarte-daim', cat: 'desserts', nom: 'Tarte au Daim', desc: 'La part.', prix: 3.00, photo: 'p:tarte-daim' },

      // Boissons
      { id: 'canette',   cat: 'boissons', nom: 'Canette 33 cl',   desc: 'Coca-Cola, Pepsi, Sprite ou 7UP.', prix: 1.30, choix: ['canette'], photo: 'p:canette' },
      { id: 'bouteille', cat: 'boissons', nom: 'Bouteille 1,5 L', desc: 'Pepsi ou Oasis, pour partager.', prix: 3.00, choix: ['bouteille'], photo: 'p:bouteille' },
    ],

    /* Grand bandeau du haut */
    diaporama: [
      { id: '540',          formule: 'seul', surtitre: 'Le plus gros de la carte', titre: 'Le 540+',            accent: '540+',      texte: '3 steaks, un œuf, 3 fromages et une galette.' },
      { id: 'tacos-2',      formule: 'seul', surtitre: 'Gratiné en option',        titre: 'Tacos 2 viandes',    accent: '2 viandes', texte: '2 viandes, sauces au choix. Gratiné : + 2,50 €.' },
      { id: 'maison-boeuf', formule: 'seul', surtitre: 'Nouveau',                  titre: 'Burger maison bœuf', accent: 'bœuf',      texte: 'Bœuf 150 g, cheddar, raclette et sauce.' },
      { id: 'le-sept-7',    formule: 'seul', surtitre: 'Il porte notre nom',       titre: 'Le Sept 7',          accent: 'Sept 7',    texte: 'Poulet, bacon de dinde, sauce boursin, fromage.' },
    ],

    /* Ce qui est proposé dans le panier quand il manque une boisson ou un dessert */
    suggestions: { boisson: ['canette', 'bouteille'], dessert: ['tiramisu', 'tarte-daim'], accompagnement: [] },
  };
})();
