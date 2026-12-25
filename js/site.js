/* =====================================================================
   LE SEPT 7 · Moteur du site
   Carte rayon par rayon, fiche d'un plat (viandes, sauces, portions,
   suppléments), panier, commande sur WhatsApp, à emporter ou en
   livraison, horaires. Aucune dépendance, aucun cookie : le panier
   reste dans le navigateur.
   ===================================================================== */
(function () {
  'use strict';

  const T = window.SEPT7;
  const F = T.formule || { seul: 'Seul', seulDetail: 'Le plat seul', menu: 'Menu', menuDetail: '', court: 'en menu' };
  const CHOIX = T.choix || {};
  const R = T.reglages;
  const apercu = !!R.apercu && !/[?&]essai\b/.test(location.search);
  const parWhatsApp = !!R.whatsapp;
  const avecLivraison = !!R.livraison;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const parId = Object.fromEntries(T.produits.map(p => [p.id, p]));
  const catParId = Object.fromEntries(T.categories.map(c => [c.id, c]));
  const CLE_PANIER = 'sept7.panier.v1';
  const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Utilitaires ---------- */
  const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
  const euros = n => fmt.format(n);
  const arrondi = n => Math.round(n * 100) / 100;
  /* Portion choisie (plats à plusieurs portions), sinon la première */
  const tailleDe = (p, nom) => (p.tailles || []).find(t => t.nom === nom) || (p.tailles || [])[0];
  const prixDe = (p, formule, taille) => {
    const t = p.tailles ? tailleDe(p, taille) : p;
    return arrondi((formule === 'menu' ? t.menu : t.prix) || 0);
  };
  const detailMenu = p => p.menuDetail || F.menuDetail;
  const echap = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Pour la recherche : sans accents, « œ » = « oe », apostrophes droites ou courbes */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/['’]/g, ' ');
  const icone = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const lire = (cle, defaut) => { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } };
  const suivre = nom => { if (window.mesure) window.mesure(nom); };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

  /* Photos des plats (fond transparent) : assets/img/plats/<nom>-160|420|600|840.webp, le nombre = grand côté */
  const PLATS = {'double-big-plus': [378, 420], 'big-burger': [420, 347], 'double-big-burger': [420, 385], 'chicken-burger': [420, 318], 'zinger-burger': [420, 264], 'zinger-rolo': [420, 223], 'cheese': [420, 303], 'double-cheese': [420, 348], 'bacon-burger': [420, 343], 'batata': [420, 384], 'toast': [420, 279], 'croque-monsieur': [420, 290], 'maison-poulet': [420, 317], 'maison-boeuf': [420, 365], 'kebab': [420, 216], 'kefta': [420, 211], 'paprika': [420, 194], 'agneau': [420, 196], 'boursin': [420, 212], 'chicken-curry': [420, 211], 'shempa': [420, 216], 'americain': [420, 259], 'mixte': [420, 225], 'cordon-bleu': [420, 210], 'double-croc': [420, 246], 'special': [420, 225], 'wrap': [420, 362], 'forma': [420, 223], 'tacos-l': [420, 205], 'tacos-xl': [420, 256], 'panini-viande': [420, 216], 'panini-fromage': [420, 229], 'panini-poulet': [420, 222], 'panini-bacon': [420, 255], 'panini-kebab': [420, 234], 'tenders': [420, 238], 'nuggets': [420, 284], 'wings': [376, 420], 'onion-rings': [420, 374], 'jalapenos': [420, 270], 'camembert': [420, 225], 'riz-thai': [420, 366], 'assiette-1': [420, 296], 'assiette-2': [420, 264], 'assiette-3': [420, 265], 'salade-cesar': [420, 307], 'tiramisu': [420, 358], 'tarte-daim': [420, 309], 'canette': [223, 420], 'bouteille': [138, 420], 'famille': [420, 240], 'kids-cheese': [420, 178], 'kids-nuggets': [420, 190], 'sans-photo': [416, 420]};
  /* Plats aussi fournis en 1200 px, pour les grands écrans */
  const GRANDS = new Set(['kebab', 'tacos-xl', 'assiette-2']);
  function photo(cle, { alt = '', lazy = true, cls = '', sizes = '(min-width: 768px) 240px, 45vw' } = {}) {
    const base = `assets/img/plats/${cle}`;
    const [w, h] = PLATS[cle] || [420, 420];
    const srcset = [160, 420, 600, 840, ...(GRANDS.has(cle) ? [1200] : [])].map(t => `${base}-${t}.webp ${Math.round(w * t / 420)}w`).join(', ');
    return `<img class="${cls}" src="${base}-420.webp" srcset="${srcset}" sizes="${sizes}" width="${w}" height="${h}" alt="${echap(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
  }
  const photoDe = p => p.photo || catParId[p.cat].photo;

  /* Mentions imprimées sur la carte du restaurant (ex. « Nouveau ») */
  const BADGES = { nouveau: 'Nouveau' };
  const badges = p => (p.tags || []).filter(t => BADGES[t]).map(t => `<span class="badge badge-${t}">${BADGES[t]}</span>`).join('');

  /* ---------- Horaires (heure de Paris) ---------- */
  function maintenantParis() {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    return { date: d, jour: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
  const enMinutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const enHeure = min => { if (min === 1440) return 'minuit'; const h = Math.floor(min / 60) % 24, m = min % 60; return `${h}h${String(m).padStart(2, '0')}`; };
  const heureCourte = min => enHeure(min).replace(/h00$/, 'h');
  const creneaux = jour => (R.horaires[jour] || []).map(([a, b]) => [enMinutes(a), enMinutes(b)]);

  function statut() {
    const { jour, minutes } = maintenantParis();
    for (const [a, b] of creneaux(jour)) if (minutes >= a && minutes < b) return { ouvert: true, fermeA: b };
    for (let i = 0; i < 8; i++) {
      const j = (jour + i) % 7;
      for (const [a] of creneaux(j)) if (i > 0 || a > minutes) return { ouvert: false, jourOffset: i, jour: j, ouvreA: a };
    }
    return { ouvert: false };
  }
  function texteStatut(s) {
    if (s.ouvert) return `Ouvert · jusqu’à ${heureCourte(s.fermeA)}`;
    if (s.ouvreA == null) return 'Fermé';
    const quand = s.jourOffset === 0 ? '' : s.jourOffset === 1 ? 'demain ' : JOURS[s.jour].toLowerCase() + ' ';
    return `Fermé · ouvre ${quand}à ${heureCourte(s.ouvreA)}`;
  }
  function majStatut() {
    const s = statut();
    $$('[data-statut]').forEach(el => { el.textContent = texteStatut(s); el.classList.toggle('ouvert', s.ouvert); el.classList.toggle('ferme', !s.ouvert); });
    return s;
  }

  /* Heures proposées dans le panier (retrait ou livraison) */
  function creneauxRetrait() {
    const s = statut();
    const { jour, minutes } = maintenantParis();
    const pas = 15, delai = R.delaiPreparation || 20;
    const liste = [];
    const ajouterJour = (offset, j, depuis) => {
      for (const [a, b] of creneaux(j)) {
        let t = Math.max(a + delai, depuis + delai);
        t = Math.ceil(t / pas) * pas;
        for (; t <= b; t += pas) {
          const prefixe = offset === 0 ? '' : offset === 1 ? 'Demain ' : JOURS[j] + ' ';
          liste.push(prefixe + enHeure(t));
        }
      }
    };
    // « Dès que possible » seulement si la commande peut être prête avant la fermeture
    const immediat = s.ouvert && minutes + delai <= s.fermeA;
    if (immediat) {
      liste.push(`Dès que possible (vers ${enHeure(Math.ceil((minutes + delai) / 5) * 5)})`);
      ajouterJour(0, jour, minutes + 10);
    } else {
      for (let i = 0; i < 8 && !liste.length; i++) ajouterJour(i, (jour + i) % 7, i === 0 ? minutes : 0);
    }
    liste.differe = !immediat;
    return liste;
  }
  const auPlusTot = v => /^Dès que possible/.test(v);
  /* L'heure choisie tient-elle encore ? (le panier peut rester ouvert longtemps) */
  function retraitPossible(v, options) {
    if (options.includes(v)) return true;
    const m = /^(\d{1,2})h(\d{2})$/.exec(v);
    return !!m && !options.differe && Number(m[1]) * 60 + Number(m[2]) >= maintenantParis().minutes + (R.delaiPreparation || 20);
  }

  /* ---------- Rayons et carte ---------- */
  const PAR_PAGE = 24;
  let limite = PAR_PAGE, recherche = '';

  /* Boutons des rayons, collés en haut pendant qu'on parcourt la carte */
  function rendreFiltres() {
    $('[data-filtres]').innerHTML = T.categories.map(c =>
      `<button class="filtre" type="button" data-filtre="${c.id}" aria-pressed="false">${photo(c.photo, { alt: '', sizes: '32px' })}<span>${echap(c.court || c.nom)}</span></button>`).join('');
  }

  // Plat sans question : il part directement au panier
  const ajoutDirect = p => !p.menu && !p.tailles && !(p.choix && p.choix.length);
  /* Choix d'une fiche : liste (un ou plusieurs choix), suppléments payants, champ libre */
  const nomChoix = v => (typeof v === 'string' ? v : v.nom);
  const prixUnite = (g, nom) => {
    const it = (g.liste || []).find(v => nomChoix(v) === nom);
    return (it && typeof it === 'object' && it.prix) || g.prix || 0;
  };
  const prixChoix = (p, choix) => arrondi(Object.entries(choix || {}).reduce((t, [id, vals]) => {
    const g = CHOIX[id];
    return g && g.texte == null ? t + vals.reduce((s, v) => s + prixUnite(g, v), 0) : t;
  }, 0));
  const minuscule = t => t.charAt(0).toLowerCase() + t.slice(1);
  function blocChoix(id) {
    const g = CHOIX[id];
    if (!g) return '';
    const n = g.nombre || 1;
    if (g.texte != null) {
      return `<div class="champ"><label for="ch-${id}">${echap(g.titre)} <small>(${g.facultatif ? 'si vous voulez' : 'à remplir'})</small></label><input class="saisie" id="ch-${id}" name="ch-${id}" placeholder="${echap(g.texte)}" maxlength="60" autocomplete="off"${g.facultatif ? '' : ` required aria-describedby="err-${id}"`}>${g.facultatif ? '' : `<p class="erreur" id="err-${id}" hidden>Indiquez ${echap(minuscule(g.titre))}.</p>`}</div>`;
    }
    /* Entre « nombre » et « max » choix (ex. 1 ou 2 sauces), ou au plus « max » choix libres */
    const plage = !g.facultatif && g.max > n;
    const plafond = g.facultatif && g.max && g.max < g.liste.length;
    const multiple = g.facultatif || n > 1 || plage;
    /* Des mots simples : combien en choisir, et si c'est obligatoire ou non */
    const aide = g.facultatif ? (g.prix ? `si vous voulez · + ${euros(g.prix)} par choix` : plafond ? `si vous voulez · ${g.max} au plus` : 'si vous voulez')
      : plage ? `choisissez-en ${n} ${g.max - n === 1 ? 'ou' : 'à'} ${g.max}` : `choisissez-en ${n}`;
    const max = g.facultatif ? (g.max || g.liste.length) : plage ? g.max : n;
    return `<fieldset class="champ" data-groupe="${id}" data-nombre="${g.facultatif ? 0 : n}" data-max="${max}">
          <legend>${echap(g.titre)} <small>(${aide})</small>${g.facultatif ? '' : `<span class="fait-coche" hidden>${icone('check')}<span class="sr">choisi</span></span>`}</legend>
          ${g.facultatif ? '' : `<p class="erreur" id="err-${id}" hidden>${g.erreur ? echap(g.erreur) : n > 1 ? `Choisissez ${n} ${echap((g.etiquette || 'choix').toLowerCase())}.` : `Choisissez ${echap(minuscule(g.titre))}.`}</p>`}
          <div class="pastilles-choix">${g.liste.map(v => {
            const nom = nomChoix(v), px = typeof v === 'object' ? v.prix : 0;
            return `<label class="option"><input type="${multiple ? 'checkbox' : 'radio'}" name="ch-${id}" value="${echap(nom)}"><span>${echap(nom)}${px ? ` <small class="prix">+ ${euros(px)}</small>` : ''}</span></label>`;
          }).join('')}${g.autre ? `<label class="option"><input type="${multiple ? 'checkbox' : 'radio'}" name="ch-${id}" value="Autre"><span>Autre</span></label>` : ''}</div>
          ${(plage || plafond) && g.maxAtteint ? `<p class="aide-max" aria-live="polite" data-texte="${echap(g.maxAtteint)}"></p>` : ''}
          ${g.autre ? `<input class="saisie saisie-autre" name="ch-${id}-autre" aria-label="${echap(g.titre)} : laquelle ?" placeholder="${echap(g.autre)}" maxlength="40" autocomplete="off" aria-describedby="err-${id}-autre" hidden><p class="erreur" id="err-${id}-autre" hidden>${echap(g.autre)}.</p>` : ''}
        </fieldset>`;
  }

  /* Prix d'un plat sur la carte : seul et en menu, comme sur la carte papier */
  function prixCarte(p) {
    const des = p.tailles ? 'dès ' : '';
    return p.menu
      ? `<span class="tag-prix"><small>Seul</small><b class="prix">${des}${euros(prixDe(p))}</b></span><span class="tag-prix tag-menu"><small>Menu</small><b class="prix">${des}${euros(prixDe(p, 'menu'))}</b></span>`
      : `<span class="tag-prix"><b class="prix">${des}${euros(prixDe(p))}</b></span>`;
  }

  /* Un seul geste par plat : « Ajouter » */
  function cartePlat(p) {
    return `<article class="plat" data-plat-ligne="${p.id}">
      <h4 class="plat-nom"><span>${echap(p.nom)}</span></h4>
      ${badges(p)}
      <button class="plat-image" type="button" data-plat="${p.id}" tabindex="-1" aria-hidden="true">${photo(photoDe(p), { alt: '', sizes: '(min-width: 1100px) 220px, (min-width: 768px) 200px, 120px' })}</button>
      ${p.desc ? `<p class="plat-desc">${echap(p.desc)}</p>` : ''}
      <div class="plat-prix">${prixCarte(p)}</div>
      <button class="btn-ajouter" type="button" ${ajoutDirect(p) ? `data-ajout-direct="${p.id}"` : `data-plat="${p.id}"`} aria-label="Ajouter au panier : ${echap(p.nom)}">${icone('plus')}Ajouter</button>
    </article>`;
  }

  function platsTrouves() {
    const mots = recherche.split(/\s+/);
    const avec = texte => T.produits.filter(p => { const t = norm(texte(p)); return mots.every(m => t.includes(m)); });
    const fiche = p => `${p.nom} ${p.desc} ${catParId[p.cat].nom}`;
    const trouves = avec(fiche);
    /* Rien dans les noms ni les descriptions : on cherche dans les choix (samouraï, Pepsi, raclette…) */
    return trouves.length ? trouves : avec(p => `${fiche(p)} ${(p.choix || []).map(id => (CHOIX[id].liste || []).map(nomChoix).join(' ')).join(' ')}`);
  }

  /* Sans recherche : toute la carte, rayon par rayon, sur fond noir ou jaune comme la carte papier */
  let rayonActif = T.categories[0].id;
  const enSections = () => !recherche;
  function rendreCarte() {
    const plus = $('[data-voir-plus]');
    if (enSections()) {
      $('[data-carte]').innerHTML = T.categories.map(c => {
        const plats = T.produits.filter(p => p.cat === c.id);
        return plats.length ? `<section class="rayon-bloc${c.fond === 'jaune' ? ' fond-jaune' : ''}" id="rayon-${c.id}" data-section="${c.id}" aria-labelledby="titre-${c.id}">
          <div class="wrap">
            <h3 class="rayon-titre" id="titre-${c.id}"><span>${echap(c.nom)}</span></h3>
            ${c.accroche ? `<p class="rayon-accroche">${echap(c.accroche)}</p>` : ''}
            <div class="grille-plats">${plats.map(cartePlat).join('')}</div>
          </div>
        </section>` : '';
      }).join('');
      $('[data-vide]').hidden = true;
      plus.hidden = true;
    } else {
      const liste = platsTrouves();
      $('[data-carte]').innerHTML = liste.length ? `<section class="rayon-bloc resultats" aria-label="Résultats de la recherche"><div class="wrap"><div class="grille-plats">${liste.slice(0, limite).map(cartePlat).join('')}</div></div></section>` : '';
      $('[data-vide]').hidden = liste.length > 0;
      plus.hidden = liste.length <= limite;
      plus.textContent = `Voir plus (${liste.length - Math.min(limite, liste.length)})`;
    }
    majRayonActif(true);
  }

  /* Le bouton du rayon qu'on est en train de regarder s'allume tout seul pendant qu'on fait défiler la carte */
  function majRayonActif(force) {
    const barre = $('[data-filtres]');
    barre.classList.toggle('colle', barre.getBoundingClientRect().top <= parseFloat(getComputedStyle(barre).top) + 1 && $('#carte').getBoundingClientRect().bottom > 160);
    let choisi = '';
    if (enSections()) {
      const limiteHaut = barre.getBoundingClientRect().bottom + 40;
      let actif = T.categories[0].id;
      $$('[data-section]').forEach(s => { if (s.getBoundingClientRect().top <= limiteHaut) actif = s.dataset.section; });
      if (actif === rayonActif && !force) return;
      rayonActif = choisi = actif;
    }
    $$('[data-filtre]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtre === choisi)));
    const pilule = $(`[data-filtre="${choisi}"]`);
    if (pilule && barre.scrollWidth > barre.clientWidth) barre.scrollTo({ left: pilule.offsetLeft - barre.clientWidth / 2 + pilule.clientWidth / 2, behavior: mouvementReduit ? 'auto' : 'smooth' });
  }
  let rafRayon = 0;
  window.addEventListener('scroll', () => { if (!rafRayon) rafRayon = requestAnimationFrame(() => { rafRayon = 0; majRayonActif(); majNavBasse(); }); }, { passive: true });

  /* Un rayon : on descend jusqu'à son titre dans la carte */
  function allerAuRayon(id) {
    if (!catParId[id]) return;
    if (recherche) { recherche = ''; limite = PAR_PAGE; $('[data-recherche]').value = ''; rendreCarte(); }
    rayonActif = id;
    const bloc = document.getElementById('rayon-' + id);
    if (bloc) bloc.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' });
    majRayonActif(true);
  }

  function brancherCarte() {
    const champ = $('[data-recherche]');
    let minuteur;
    champ.addEventListener('input', () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => { recherche = norm(champ.value).trim(); limite = PAR_PAGE; rendreCarte(); }, 120);
    });
    $('[data-voir-plus]').addEventListener('click', () => { limite += PAR_PAGE; rendreCarte(); });
    $('[data-filtres]').addEventListener('click', e => { const f = e.target.closest('[data-filtre]'); if (f) allerAuRayon(f.dataset.filtre); });
    $('[data-carte]').addEventListener('click', e => {
      const d = e.target.closest('[data-ajout-direct]');
      if (d) {
        const p = parId[d.dataset.ajoutDirect];
        ajouterAuPanier(p.id, { ...ligneVide });
        versPanier($('.plat-image img', d.closest('.plat')));
        toast(`${p.nom} ajouté au panier`, { panier: true });
      }
    });
    $('[data-pied-carte]').innerHTML = T.categories.map(c => `<li><a href="#carte" data-aller-rayon="${c.id}">${echap(c.nom)}</a></li>`).join('');
  }

  /* ---------- Horaires ---------- */
  function rendreHoraires() {
    const auj = maintenantParis().jour;
    const texte = j => { const c = creneaux(j); return c.length ? c.map(([a, b]) => `${heureCourte(a)} – ${heureCourte(b)}`).join(' · ') : 'Fermé'; };
    const ordre = [1, 2, 3, 4, 5, 6, 0];
    /* Mêmes horaires toute la semaine : une seule ligne */
    const pareil = ordre.every(j => texte(j) === texte(1));
    $('[data-horaires] tbody').innerHTML = pareil
      ? `<tr><td>Tous les jours</td><td>${texte(1)}</td></tr>`
      : ordre.map(j => `<tr class="${j === auj ? 'aujourdhui' : ''}"><td>${JOURS[j]}${j === auj ? ' (aujourd’hui)' : ''}</td><td>${texte(j)}</td></tr>`).join('');
  }

  /* ---------- Fiche d'un plat ---------- */
  const fiche = $('#fiche');
  const ficheForm = $('[data-fiche-form]');
  let ficheProduit = null;

  function ouvrirFiche(id, formule) {
    const p = parId[id]; if (!p) return;
    ficheProduit = p;
    questionsPassees = new Set();
    const enMenu = !!p.menu && formule === 'menu';
    const sucre = p.cat === 'desserts' || p.cat === 'boissons'; // pas de « sans oignons » pour un dessert ou une boisson
    ficheForm.innerHTML = `
      <div class="fiche-visuel">
        <span class="fiche-disque" aria-hidden="true"></span>
        ${photo(photoDe(p), { alt: p.nom, lazy: false, sizes: '(min-width: 640px) 360px, 260px' })}
        <button class="rond" type="button" data-fermer-fiche aria-label="Fermer">${icone('fermer')}</button>
      </div>
      <div class="fiche-corps">
        <div>
          ${badges(p) ? `<div class="plat-badges">${badges(p)}</div>` : ''}
          <h2 id="fiche-titre">${echap(p.nom)}</h2>
          ${p.desc ? `<p class="desc">${echap(p.desc)}</p>` : ''}
        </div>
        ${p.tailles ? `<fieldset class="champ">
          <legend>Combien ?</legend>
          <div class="choix-formule choix-tailles" data-n="${p.tailles.length}">${p.tailles.map((t, i) => `<label class="option"><input type="radio" name="taille" value="${echap(t.nom)}"${i === 0 ? ' checked' : ''}><span><b>${echap(t.nom)}</b><span class="prix">${euros(t.prix)}</span></span></label>`).join('')}</div>
        </fieldset>` : ''}
        ${p.menu ? `<fieldset class="champ">
          <legend>Seul ou en menu ?</legend>
          <div class="choix-formule">
            <label class="option"><input type="radio" name="formule" value="seul"${enMenu ? '' : ' checked'}><span><b>${F.seul}</b><small>${F.seulDetail}</small><span class="prix" data-prix-formule="seul"></span></span></label>
            <label class="option"><input type="radio" name="formule" value="menu"${enMenu ? ' checked' : ''}><span><b>${F.menu}</b><small data-detail-menu></small><span class="prix" data-prix-formule="menu"></span></span></label>
          </div>
        </fieldset>
        ${T.boissonsMenu.length ? `<fieldset class="champ" data-bloc-boisson hidden>
          <legend>Boisson du menu</legend>
          <div class="pastilles-choix">${T.boissonsMenu.map((b, i) => `<label class="option"><input type="radio" name="boisson" value="${echap(b)}"${i === 0 ? ' checked' : ''}><span>${echap(b)}</span></label>`).join('')}</div>
        </fieldset>` : ''}` : ''}
        ${(p.choix || []).map(blocChoix).join('')}
        <div class="champ"><label for="f-note">Une précision ? <small>(si vous voulez)</small></label><textarea class="zone" id="f-note" name="note" maxlength="160" placeholder="${sucre ? 'Écrivez ici si besoin' : 'Ex. sans oignons, bien cuit'}"></textarea></div>
      </div>
      <div class="fiche-pied">
        <div class="quantite" role="group" aria-label="Quantité">
          <button type="button" data-qte="-1" aria-label="Retirer un">−</button>
          <output name="qte" aria-live="polite">1</output>
          <button type="button" data-qte="1" aria-label="Ajouter un">+</button>
        </div>
        <button class="btn" type="submit"><span>Ajouter<span class="au-panier"> au panier</span></span><span class="prix" data-fiche-total></span></button>
      </div>`;
    majFiche();
    ouvrirDialog(fiche);
  }

  function lireChoix() {
    const f = ficheForm, val = n => ((f.querySelector(`[name="${n}"]`) || {}).value || '').trim();
    const lireUn = id => (CHOIX[id] && CHOIX[id].texte != null ? [val('ch-' + id)].filter(Boolean)
      : $$(`input[name="ch-${id}"]:checked`, f).map(c => (c.value === 'Autre' && val(`ch-${id}-autre`) ? val(`ch-${id}-autre`) : c.value)));
    return Object.fromEntries((ficheProduit.choix || []).map(id => [id, lireUn(id)]).filter(([, v]) => v.length));
  }

  function lireFiche() {
    const f = ficheForm;
    const formule = (f.querySelector('input[name="formule"]:checked') || {}).value || 'seul';
    const val = n => ((f.querySelector(`[name="${n}"]`) || {}).value || '').trim();
    return {
      formule,
      taille: (f.querySelector('input[name="taille"]:checked') || {}).value || '',
      boisson: formule === 'menu' ? (f.querySelector('input[name="boisson"]:checked') || {}).value || '' : '',
      note: val('note'),
      choix: lireChoix(),
      qte: Number(f.querySelector('output[name="qte"]').textContent) || 1,
    };
  }

  function majFiche() {
    const o = lireFiche();
    const p = ficheProduit;
    /* Seul ou menu : les prix suivent la portion choisie */
    const seul = prixDe(p, 'seul', o.taille), menu = prixDe(p, 'menu', o.taille);
    const ps = $('[data-prix-formule="seul"]', ficheForm), pm = $('[data-prix-formule="menu"]', ficheForm), dm = $('[data-detail-menu]', ficheForm);
    if (ps) ps.textContent = euros(seul);
    if (pm) pm.textContent = euros(menu);
    if (dm) dm.textContent = `+ ${euros(arrondi(menu - seul))} : ${detailMenu(p)}`;
    const bloc = $('[data-bloc-boisson]', ficheForm);
    if (bloc) bloc.hidden = o.formule !== 'menu';
    $('[data-fiche-total]', ficheForm).textContent = euros((prixDe(p, o.formule, o.taille) + prixChoix(p, o.choix)) * o.qte);
    /* Choix multiples : on bloque les cases au-delà du nombre permis, et on efface l'erreur dès que c'est bon */
    $$('fieldset[data-groupe]', ficheForm).forEach(fs => {
      const autre = $('.saisie-autre', fs), caseAutre = $('input[value="Autre"]', fs);
      if (autre) {
        autre.hidden = !(caseAutre && caseAutre.checked);
        if (autre.hidden) verifierChamp(autre, true);
      }
      const cases = $$('input[type="checkbox"], input[type="radio"]', fs), coches = cases.filter(c => c.checked).length;
      const max = Number(fs.dataset.max), voulu = Number(fs.dataset.nombre);
      if (cases[0] && cases[0].type === 'checkbox') cases.forEach(c => { c.disabled = !c.checked && coches >= max; });
      if (voulu && coches >= voulu) marquerGroupe(fs, true);
      /* Question réglée : une coche à côté du titre */
      const coche = $('.fait-coche', fs);
      if (coche) coche.hidden = !(voulu && coches >= voulu);
      /* Maximum atteint (ex. 2 sauces) : les autres boutons sont grisés, une phrase dit quoi faire */
      const aideMax = $('.aide-max', fs);
      if (aideMax) aideMax.textContent = coches >= max ? aideMax.dataset.texte : '';
    });
    $('[data-qte="-1"]', ficheForm).disabled = o.qte <= 1;
  }

  /* Fait monter une question en haut de la fiche, sous la photo */
  function montrerQuestion(champ) {
    const corps = $('.fiche-corps', ficheForm);
    if (!champ || !corps) return;
    const haut = champ.getBoundingClientRect().top - corps.getBoundingClientRect().top + corps.scrollTop - 10;
    corps.scrollTo({ top: Math.max(0, haut), behavior: mouvementReduit ? 'auto' : 'smooth' });
  }
  /* Une question réglée : la fiche glisse toute seule jusqu'à la suivante (une seule fois par question) */
  let questionsPassees = new Set(), dernierToucher = 0;
  ficheForm.addEventListener('pointerdown', () => { dernierToucher = Date.now(); });
  ficheForm.addEventListener('change', e => {
    majFiche();
    const fs = e.target.closest('fieldset[data-groupe]');
    /* Au clavier ou avec un lecteur d'écran, la fiche ne bouge pas toute seule */
    if (!fs || !fiche.open || Date.now() - dernierToucher > 1500 || questionsPassees.has(fs.dataset.groupe) || e.target.value === 'Autre') return;
    /* Question réglée jusqu'au bout : le nombre maximum est choisi (ex. 2 viandes, 2 sauces) */
    if (!Number(fs.dataset.nombre) || $$('input:checked', fs).length !== Number(fs.dataset.max)) return;
    questionsPassees.add(fs.dataset.groupe);
    const champs = $$('.fiche-corps .champ', ficheForm).filter(c => c.getClientRects().length);
    const suivante = champs[champs.indexOf(fs) + 1];
    const corps = $('.fiche-corps', ficheForm);
    setTimeout(() => {
      if (suivante && document.contains(suivante) && suivante.getBoundingClientRect().top > corps.getBoundingClientRect().top + 20) montrerQuestion(suivante);
    }, 260);
  });
  ficheForm.addEventListener('click', e => {
    const b = e.target.closest('[data-qte]');
    if (b) {
      const out = $('output[name="qte"]', ficheForm);
      out.textContent = Math.min(20, Math.max(1, Number(out.textContent) + Number(b.dataset.qte)));
      majFiche();
    }
    if (e.target.closest('[data-fermer-fiche]')) fermerDialog(fiche);
    /* Une sauce grisée touchée alors que le maximum est atteint : on montre la phrase qui explique quoi faire */
    const grise = e.target.closest('.option');
    const aideMax = grise && grise.querySelector('input:disabled') && $('.aide-max', grise.closest('fieldset'));
    if (aideMax && aideMax.textContent) aideMax.scrollIntoView({ block: 'nearest', behavior: mouvementReduit ? 'auto' : 'smooth' });
  });
  /* Affiche ou efface l'erreur d'un champ ; renvoie true si le champ est valide */
  function verifierChamp(champ, valide) {
    if (!champ) return true;
    const msg = document.getElementById((champ.getAttribute('aria-describedby') || '').split(' ').pop());
    if (valide) champ.removeAttribute('aria-invalid'); else champ.setAttribute('aria-invalid', 'true');
    if (msg && msg.classList.contains('erreur')) msg.hidden = valide;
    return valide;
  }
  function marquerGroupe(fs, valide) {
    const msg = document.getElementById('err-' + fs.dataset.groupe);
    if (msg) msg.hidden = valide;
    fs.classList.toggle('invalide', !valide);
    return valide;
  }
  ficheForm.addEventListener('input', e => {
    if (e.target.matches('[required], .saisie-autre') && e.target.value.trim()) verifierChamp(e.target, true);
  });

  ficheForm.addEventListener('submit', e => {
    e.preventDefault();
    /* Ce qui manque, dans l'ordre de la fiche. Un seul message à la fois : celui de la première question à régler */
    const manques = [];
    $$('[required]', ficheForm).forEach(c => { if (!c.value.trim()) manques.push({ el: c, marquer: v => verifierChamp(c, v) }); });
    $$('fieldset[data-groupe]', ficheForm).forEach(fs => {
      const voulu = Number(fs.dataset.nombre);
      if (voulu && $$('input:checked', fs).length < voulu) manques.push({ el: $('input', fs), marquer: v => marquerGroupe(fs, v) });
      const autre = $('.saisie-autre', fs);
      if (autre && !autre.hidden && !autre.value.trim()) manques.push({ el: autre, marquer: v => verifierChamp(autre, v) });
    });
    if (manques.length) {
      const premier = manques.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
      premier.marquer(false);
      premier.el.focus({ preventScroll: true });
      montrerQuestion(premier.el.closest('.champ'));
      return;
    }
    const o = lireFiche();
    const img = $('.fiche-visuel img', ficheForm);
    ajouterAuPanier(ficheProduit.id, o);
    if (!panierDlg.open && versPanier(img)) img.style.visibility = 'hidden';
    fermerDialog(fiche);
    toast(`${o.qte > 1 ? o.qte + ' × ' : ''}${ficheProduit.nom}${o.taille ? ' · ' + o.taille : ''}${o.formule === 'menu' ? ' ' + F.court : ''} ajouté`, { panier: !panierDlg.open });
  });

  /* ---------- Fenêtres ---------- */
  /* Chaque fenêtre retient d'où elle a été ouverte : une fiche peut s'ouvrir par-dessus le panier */
  const retourFocus = new Map();
  /* Le bouton « retour » du téléphone ferme la fenêtre du dessus au lieu de quitter le site :
     l'historique du navigateur compte une étape de plus par fenêtre ouverte */
  let etapes = (history.state && history.state.fenetres) || 0, recul = false, hauteur = 0, ensuite = null;
  const fenetres = () => [panierDlg, fiche].filter(d => d.open);
  function calerHistorique() {
    if (recul) return;
    const voulu = fenetres().length;
    if (etapes < voulu) {
      if (!etapes) hauteur = window.scrollY;
      history.scrollRestoration = 'manual';
      while (etapes < voulu) history.pushState({ fenetres: ++etapes }, '');
    } else if (etapes > voulu) { recul = true; history.go(voulu - etapes); etapes = voulu; }
  }
  window.addEventListener('popstate', () => {
    const apresFermeture = recul;
    if (recul) recul = false;
    else {
      etapes = (history.state && history.state.fenetres) || 0;
      fenetres().slice(etapes).reverse().forEach(fermerDialog);
    }
    if (!etapes && history.scrollRestoration === 'manual') {
      /* La page reste où elle était quand la fenêtre s'est ouverte */
      if (Math.abs(window.scrollY - hauteur) > 1) window.scrollTo({ top: hauteur, behavior: 'instant' });
      requestAnimationFrame(() => { if (!etapes) history.scrollRestoration = 'auto'; });
    }
    calerHistorique();
    if (apresFermeture && ensuite) { requestAnimationFrame(ensuite); ensuite = null; }
  });
  window.addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  function ouvrirDialog(d) {
    if (d.open) return;
    retourFocus.set(d, document.activeElement);
    if (d === panierDlg) panierOuvertA = Date.now();
    $('[data-toast]').classList.remove('visible');
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.style.setProperty('--barre', `${window.innerWidth - document.documentElement.clientWidth}px`);
    document.body.classList.add('verrou');
    calerHistorique();
  }
  function fermerDialog(d) {
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
  }
  const panierDlg = $('#panier');
  [fiche, panierDlg].forEach(d => {
    d.addEventListener('close', () => {
      if (!fiche.open && !panierDlg.open) document.body.classList.remove('verrou');
      calerHistorique();
      const origine = retourFocus.get(d), msg = $('[data-toast]');
      if (d.contains(msg)) document.body.append(msg);
      if (origine && document.contains(origine)) origine.focus({ preventScroll: true });
      else if (panierDlg.open) $('#panier-titre').focus({ preventScroll: true });
    });
    d.addEventListener('click', e => { if (e.target === d) fermerDialog(d); });
  });

  /* Téléphone : on tire la photo du plat vers le bas pour refermer la fiche */
  {
    let y0 = null, dy = 0, t0 = 0;
    const petitEcran = window.matchMedia('(max-width: 639px)');
    fiche.addEventListener('touchstart', e => {
      y0 = petitEcran.matches && e.touches.length === 1 && e.target.closest('.fiche-visuel') && !e.target.closest('button') ? e.touches[0].clientY : null;
      dy = 0; t0 = Date.now();
    }, { passive: true });
    fiche.addEventListener('touchmove', e => {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      fiche.classList.add('tiree');
      fiche.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    const lacher = () => {
      if (y0 == null) return;
      y0 = null;
      void fiche.offsetHeight;
      fiche.classList.remove('tiree');
      fiche.style.transform = '';
      if (dy > 110 || (dy > 40 && dy / (Date.now() - t0) > .6)) fermerDialog(fiche);
    };
    fiche.addEventListener('touchend', lacher);
    fiche.addEventListener('touchcancel', () => { dy = 0; lacher(); });
  }

  /* La photo du plat ajouté file jusqu'au bouton du panier */
  function versPanier(img) {
    const cible = $$('.nav-panier-rond, .rond-panier').find(b => b.getClientRects().length);
    if (mouvementReduit || !img || !cible || typeof img.animate !== 'function') return false;
    const a = img.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) return false;
    const vol = new Image();
    vol.src = img.currentSrc || img.src; vol.alt = ''; vol.className = 'vol';
    vol.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(vol);
    /* Au-dessus de la fiche qui se referme, là où le navigateur le permet */
    if ('popover' in vol) { vol.popover = 'manual'; try { vol.showPopover(); } catch (e) { /* reste dans la page */ } }
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, k = Math.min(1, 30 / a.width);
    vol.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx * .45}px, ${dy * .45 - 46}px) scale(${(1 + k) / 2})`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: .5 },
    ], { duration: 560, easing: 'cubic-bezier(.45, .05, .35, 1)' }).finished.catch(() => {}).then(() => vol.remove());
    return true;
  }

  /* ---------- Panier ---------- */
  let panier = lire(CLE_PANIER, []).filter(l => parId[l.id]);
  let commandeEnvoyee = false;
  let dernierRecap = { retrait: '', texte: '' };
  let dernierRetrait = '';
  let panierOuvertA = Date.now();

  const cleLigne = (id, o) => [id, o.taille, o.formule, o.boisson, JSON.stringify(o.choix || {}), o.note].join('|');
  const ligneVide = { formule: 'seul', taille: '', boisson: '', choix: {}, note: '', qte: 1 };
  const garderLigne = o => ({ formule: o.formule || 'seul', taille: o.taille || '', boisson: o.boisson || '', choix: o.choix || {}, note: o.note || '', qte: o.qte || 1 });
  function ajouterAuPanier(id, o) {
    const k = cleLigne(id, o);
    const existante = panier.find(l => l.k === k);
    if (existante) existante.qte = Math.min(20, existante.qte + o.qte);
    else panier.push({ k, id, ...garderLigne(o) });
    commandeEnvoyee = false;
    suivre('ajout-panier');
    sauver();
  }
  const prixLigne = l => arrondi((prixDe(parId[l.id], l.formule, l.taille) + prixChoix(parId[l.id], l.choix)) * l.qte);
  const totalPanier = () => arrondi(panier.reduce((s, l) => s + prixLigne(l), 0));
  const nbArticles = () => panier.reduce((s, l) => s + l.qte, 0);

  function sauver() { ecrire(CLE_PANIER, panier); majCompteurs(); rendrePanier(); rendreReprise(); }

  function majCompteurs() {
    const n = nbArticles();
    $$('[data-compteur]').forEach(el => {
      if (el.textContent !== String(n)) { el.classList.remove('saut'); void el.offsetWidth; el.classList.add('saut'); }
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
    });
    $$('[data-total-nav]').forEach(el => { el.textContent = n > 0 ? euros(totalPanier()) : 'Panier'; });
    $$('.nav-panier').forEach(b => b.classList.toggle('plein', n > 0));
    $$('.nav-panier, .rond-panier').forEach(b => b.setAttribute('aria-label', n ? `Ouvrir le panier : ${n} article${n > 1 ? 's' : ''}, ${euros(totalPanier())}` : 'Ouvrir le panier'));
  }

  function detailLigne(l) {
    const d = [];
    const p = parId[l.id];
    if (l.taille) d.push(l.taille);
    if (l.formule === 'menu') d.push(`${F.menu} (${detailMenu(p)})${l.boisson ? ' · ' + l.boisson : ''}`);
    else if (p.menu) d.push(F.seul);
    (p.choix || []).forEach(id => {
      const g = CHOIX[id], vals = (l.choix || {})[id];
      if (g && vals && vals.length) d.push(`${(vals.length > 1 && g.pluriel) || g.etiquette || g.titre} : ${vals.join(', ')}`);
    });
    if (l.note) d.push('« ' + l.note + ' »');
    return d;
  }

  const cleJour = () => { const { date } = maintenantParis(); return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`; };
  const brouillon = { nom: '', retrait: '', remarque: '', mode: '', adresse: '', jour: '', ...lire('sept7.client.v1', {}) };
  const garderBrouillon = () => { brouillon.jour = cleJour(); ecrire('sept7.client.v1', brouillon); };
  const enLivraison = () => avecLivraison && brouillon.mode === 'livraison';

  /* Remet la liste des heures à jour sans toucher au reste du panier. L'heure choisie est gardée tant qu'elle est possible. */
  function majRetrait() {
    const liste = $('#c-retrait', panierDlg);
    if (!liste) return;
    const options = creneauxRetrait(), choisie = liste.value;
    const garder = retraitPossible(choisie, options) ? choisie : options[0];
    if (!options.includes(garder)) options.splice(auPlusTot(options[0]) ? 1 : 0, 0, garder);
    liste.innerHTML = options.map(o => `<option${o === garder ? ' selected' : ''}>${echap(o)}</option>`).join('');
  }

  /* À emporter ou livraison : l'adresse n'est demandée que pour une livraison */
  function majMode() {
    const livre = enLivraison();
    const bloc = $('[data-bloc-adresse]', panierDlg);
    if (bloc) bloc.hidden = !livre;
    $$('[data-mot-heure]', panierDlg).forEach(el => { el.textContent = livre ? 'Heure de livraison' : 'Heure de retrait'; });
    $$('[data-note-total]', panierDlg).forEach(el => { el.hidden = !livre; });
  }

  /* Le panier est réécrit à chaque changement : on remet le clavier là où il était */
  function rendrePanier() {
    const actif = document.activeElement, avant = actif && $('[data-panier-corps]').contains(actif) ? actif : null;
    const repere = !avant ? '' : avant.id ? `#${avant.id}`
      : avant.dataset.ligneQte ? `[data-ligne-qte="${avant.dataset.ligneQte}"][data-delta="${avant.dataset.delta}"]`
      : avant.dataset.ligneSuppr ? `[data-ligne-suppr="${avant.dataset.ligneSuppr}"]` : '';
    ecrirePanier();
    if (!avant || document.contains(avant)) return;
    const suite = (repere && $(repere, panierDlg)) || $('#panier-titre');
    (suite.disabled ? $('[data-delta="-1"]', suite.parentElement) : suite).focus({ preventScroll: true });
  }

  function ecrirePanier() {
    const corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
    if (commandeEnvoyee && !parWhatsApp) {
      corps.innerHTML = `<div class="envoye">
        <div class="envoye-icone envoye-tel">${icone('tel')}</div>
        <strong>Appelez-nous pour la passer</strong>
        <p>Votre commande est prête. Appelez le <b>${R.telephone}</b> et lisez-la : on la prépare pour <b>${echap(dernierRecap.retrait)}</b>.</p>
        <a class="btn btn-plein btn-appel" href="tel:${R.telephoneIntl}">${icone('tel')}Appeler le ${R.telephone}</a>
        <div class="recap" aria-label="Votre commande">${echap(dernierRecap.texte)}</div>
      </div>`;
      corps.scrollTop = 0;
      pied.innerHTML = `<button class="btn btn-plein" type="button" data-vider>${icone('check')}C’est commandé</button>
        <button class="lien-discret" type="button" data-retour>Revenir à ma commande</button>`;
      return;
    }
    if (commandeEnvoyee) {
      corps.innerHTML = `<div class="envoye">
        <div class="envoye-icone">${icone('whatsapp')}</div>
        <strong>Plus qu’une étape</strong>
        <p>Dans WhatsApp, appuyez sur <b>Envoyer</b> pour que votre commande nous arrive.</p>
        <p>WhatsApp ne s’est pas ouvert ? Appelez-nous au <a href="tel:${R.telephoneIntl}"><b>${R.telephone}</b></a>.</p>
      </div>`;
      pied.innerHTML = `<button class="btn btn-plein" type="button" data-vider>${icone('check')}C’est envoyé</button>
        <button class="lien-discret" type="button" data-retour>Revenir à ma commande</button>`;
      return;
    }
    if (!panier.length) {
      corps.innerHTML = `${blocReprise('panier')}<div class="panier-vide"><img src="assets/img/plats/double-big-burger-420.webp" width="${(PLATS['double-big-burger'] || [420])[0]}" height="${(PLATS['double-big-burger'] || [0, 420])[1]}" alt="" loading="lazy"><strong>Votre panier est vide</strong><p>Ajoutez un plat depuis la carte pour commencer votre commande.</p><a class="btn" href="#carte" data-fermer-panier>Voir la carte</a></div>`;
      pied.innerHTML = `<p class="petit-texte">Une question ? Appelez le <a href="tel:${R.telephoneIntl}">${R.telephone}</a></p>`;
      return;
    }
    const s = statut();
    const options = creneauxRetrait();
    const retraitChoisi = brouillon.jour === cleJour() && options.includes(brouillon.retrait) ? brouillon.retrait : options[0];
    const livre = enLivraison();
    corps.innerHTML = `
      <h3 class="etape-panier"><span aria-hidden="true">1</span>Votre commande</h3>
      <ul class="lignes">${panier.map((l, i) => {
        const p = parId[l.id];
        return `<li class="ligne">
          <span class="ligne-img">${photo(photoDe(p), { alt: '', sizes: '62px' })}</span>
          <div><div class="ligne-nom">${echap(p.nom)}</div>${detailLigne(l).map(t => `<div class="ligne-detail">${echap(t)}</div>`).join('')}</div>
          <div class="ligne-prix prix">${euros(prixLigne(l))}</div>
          <div class="ligne-actions">
            <div class="quantite petite" role="group" aria-label="Quantité de ${echap(p.nom)}">
              <button type="button" data-ligne-qte="${i}" data-delta="-1" aria-label="Retirer un">−</button>
              <output>${l.qte}</output>
              <button type="button" data-ligne-qte="${i}" data-delta="1" aria-label="Ajouter un"${l.qte >= 20 ? ' disabled' : ''}>+</button>
            </div>
            <button class="lien-discret" type="button" data-ligne-suppr="${i}">Supprimer</button>
          </div>
          ${propositionMenu(l, i)}
        </li>`;
      }).join('')}</ul>
      ${suggestions()}
      <form class="commande" data-commande novalidate>
        ${avecLivraison ? `<h3 class="etape-panier"><span aria-hidden="true">2</span>À emporter ou en livraison&nbsp;?</h3>
        <fieldset class="champ champ-mode" data-groupe-mode>
          <legend class="sr">À emporter ou en livraison ?</legend>
          <p class="erreur" id="err-mode" hidden>Choisissez : à emporter ou livraison.</p>
          <div class="choix-formule">
            <label class="option"><input type="radio" name="mode" value="emporter"${brouillon.mode === 'emporter' ? ' checked' : ''}><span><b>À emporter</b><small>Vous venez la chercher, ${echap(R.adresse)}</small></span></label>
            <label class="option"><input type="radio" name="mode" value="livraison"${livre ? ' checked' : ''}><span><b>Livraison</b><small>Chez vous ou au bureau</small></span></label>
          </div>
        </fieldset>` : ''}
        <h3 class="etape-panier"><span aria-hidden="true">${avecLivraison ? 3 : 2}</span>Votre prénom et l’heure</h3>
        ${options.differe ? `<p class="alerte">${s.ouvert ? 'Il est trop tard pour ce soir.' : 'Nous sommes fermés pour le moment.'} Votre commande sera préparée pour l’heure choisie.</p>` : ''}
        <div class="champ"><label for="c-nom">Votre prénom</label><input class="saisie" id="c-nom" name="nom" autocomplete="given-name" required minlength="2" maxlength="40" value="${echap(brouillon.nom)}" placeholder="Pour savoir que c’est vous" aria-describedby="err-nom"><p class="erreur" id="err-nom" hidden>Indiquez votre prénom (2 lettres minimum).</p></div>
        ${avecLivraison ? `<div class="champ" data-bloc-adresse${livre ? '' : ' hidden'}><label for="c-adresse">Adresse de livraison</label><input class="saisie" id="c-adresse" name="adresse" autocomplete="street-address" maxlength="140" value="${echap(brouillon.adresse)}" placeholder="Numéro, rue, ville" aria-describedby="aide-frais err-adresse"><p class="aide" id="aide-frais">${echap(R.livraison.frais)}</p><p class="erreur" id="err-adresse" hidden>Indiquez l’adresse de livraison : numéro, rue et ville.</p></div>` : ''}
        <div class="piege" aria-hidden="true"><label for="c-site">Ne pas remplir</label><input id="c-site" name="site" tabindex="-1" autocomplete="off"></div>
        <div class="champ"><label for="c-retrait" data-mot-heure>${livre ? 'Heure de livraison' : 'Heure de retrait'}</label>
          <select class="saisie" id="c-retrait" name="retrait">${options.map(o => `<option${o === retraitChoisi ? ' selected' : ''}>${echap(o)}</option>`).join('')}</select>
        </div>
        <div class="champ"><label for="c-remarque">Un mot pour la cuisine ? <small>(si vous voulez)</small></label><input class="saisie" id="c-remarque" name="remarque" maxlength="140" value="${echap(brouillon.remarque)}" placeholder="Ex. sauces à part, code de la porte"></div>
        <p class="erreur" id="err-envoi" role="alert" hidden></p>
      </form>`;
    const total = `<div class="total"><span>Total<small data-note-total${livre ? '' : ' hidden'}> sans la livraison</small></span><strong class="prix">${euros(totalPanier())}</strong></div>`;
    pied.innerHTML = parWhatsApp ? `${total}
      <button class="btn btn-whatsapp btn-plein" type="button" data-envoyer>${icone('whatsapp')}Envoyer ma commande</button>
      <p class="petit-texte">WhatsApp va s’ouvrir avec votre commande déjà écrite : appuyez sur <b>Envoyer</b>.</p>
      <p class="petit-texte">Vous n’avez pas WhatsApp ? Appelez le <a href="tel:${R.telephoneIntl}">${R.telephone}</a></p>`
      : `${total}
      <button class="btn btn-plein" type="button" data-envoyer>${icone('tel')}Commander par téléphone</button>
      <p class="petit-texte">Votre commande s’affiche, prête à lire : vous appelez le ${R.telephone}.</p>`;
    /* APERÇU : pas de commande en ligne, seulement par téléphone (voir reglages.apercu) */
    if (apercu) pied.innerHTML = `${total}
      <p class="apercu-panier">Ce site est un aperçu : la commande en ligne n’est pas encore ouverte. Pour commander, appelez le <b>${R.telephone}</b>.</p>
      <a class="btn btn-plein" href="tel:${R.telephoneIntl}">${icone('tel')}Commander par téléphone</a>`;
  }

  /* Panier → menu en un geste : le client choisit juste sa boisson */
  function propositionMenu(l, i) {
    const p = parId[l.id];
    if (l.formule === 'menu' || !p.menu) return '';
    const supplement = arrondi(prixDe(p, 'menu', l.taille) - prixDe(p, 'seul', l.taille));
    return `<div class="passer-menu">
      ${T.boissonsMenu.length ? `<p><b>${F.menu} pour + ${euros(supplement)}${l.qte > 1 ? ' chacun' : ''}</b> : ${detailMenu(p)}. Votre boisson :</p>
      <div class="passer-menu-choix">${T.boissonsMenu.map(bo => `<button type="button" data-menu-ligne="${i}" data-boisson="${echap(bo)}">${echap(bo)}</button>`).join('')}</div>`
      : `<p><b>${F.menu} pour + ${euros(supplement)}${l.qte > 1 ? ' chacun' : ''}</b> : ${detailMenu(p)}</p>
      <div class="passer-menu-choix"><button type="button" data-menu-ligne="${i}">${F.bouton}</button></div>`}
    </div>`;
  }

  /* Suggestions selon ce qu'il manque à la commande : une boisson, un dessert */
  const SUGGESTIONS = T.suggestions || { boisson: [], dessert: [] };
  function suggestions() {
    const dans = new Set(panier.map(l => l.id));
    const ids = new Set(panier.map(l => l.id));
    const aBoisson = panier.some(l => l.formule === 'menu' || SUGGESTIONS.boisson.includes(l.id) || Object.keys(l.choix || {}).some(k => /boisson|bouteille|canette/i.test(k)));
    const aDessert = SUGGESTIONS.dessert.some(id => ids.has(id));
    /* Un plat qui peut passer en menu propose déjà sa boisson : on ne la propose pas deux fois */
    const peutMenu = panier.some(l => l.formule !== 'menu' && parId[l.id].menu);
    const manque = { boisson: !aBoisson && !peutMenu, dessert: !aDessert };
    const dispo = type => SUGGESTIONS[type].filter(id => parId[id] && !dans.has(id));
    const liste = [];
    for (const type of ['boisson', 'dessert']) if (manque[type]) for (const id of dispo(type)) if (liste.length < 3) liste.push(id);
    if (!liste.length) return '';
    const titre = manque.boisson && manque.dessert ? 'Un petit plus ?' : manque.boisson ? 'Une boisson avec ça ?' : 'Un petit dessert ?';
    return `<div class="suggestions"><h3>${titre}</h3><div class="suggestions-liste">${liste.map(id => {
      const p = parId[id];
      return `<button class="suggestion" type="button" data-suggestion="${id}" aria-label="Ajouter ${echap(p.nom)}, ${euros(prixDe(p))}">
        ${photo(photoDe(p), { alt: '', sizes: '48px' })}<span>${echap(p.nom)}</span><b class="prix">+ ${euros(prixDe(p))}</b></button>`;
    }).join('')}</div></div>`;
  }

  /* ---------- « Comme la dernière fois » : la dernière commande envoyée, à recommander en un geste ---------- */
  const CLE_DERNIERE = 'sept7.derniere-commande.v1';
  const derniereCommande = () => {
    const d = lire(CLE_DERNIERE, null);
    if (!d || !Array.isArray(d.lignes)) return null;
    const lignes = d.lignes.filter(l => parId[l.id] && l.qte > 0);
    return lignes.length ? { date: d.date, lignes } : null;
  };
  function blocReprise(ou) {
    const d = derniereCommande();
    if (!d) return '';
    const total = arrondi(d.lignes.reduce((s, l) => s + prixLigne(l), 0));
    const noms = d.lignes.map(l => `${l.qte} × ${parId[l.id].nom}${l.formule === 'menu' ? ` (${F.court})` : ''}`);
    const resume = noms.slice(0, 2).join(', ') + (noms.length > 2 ? ` et ${noms.length - 2} autre${noms.length > 3 ? 's' : ''}` : '');
    return `<div class="reprise reprise-${ou}">
      <span class="reprise-img">${photo(photoDe(parId[d.lignes[0].id]), { alt: '', sizes: '64px' })}</span>
      <div class="reprise-texte"><b>Comme la dernière fois ?</b><span>${echap(resume)} · <span class="prix">${euros(total)}</span></span></div>
      <button class="btn btn-jaune reprise-btn" type="button" data-recommander>Recommander</button>
    </div>`;
  }
  function rendreReprise() {
    const zone = $('[data-reprise]');
    if (!zone) return;
    const html = panier.length ? '' : blocReprise('carte');
    zone.innerHTML = html;
    zone.hidden = !html;
  }
  function recommander() {
    const d = derniereCommande();
    if (!d) return;
    d.lignes.forEach(l => ajouterAuPanier(l.id, garderLigne(l)));
    suivre('recommander');
    commandeEnvoyee = false;
    rendrePanier();
    ouvrirDialog(panierDlg);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-recommander]')) recommander(); });

  function messageWhatsApp(f) {
    const livre = f.mode === 'livraison';
    const lignes = panier.map(l => {
      const p = parId[l.id];
      const d = detailLigne(l);
      return `• ${l.qte} × ${p.nom} — ${euros(prixLigne(l))}${d.length ? '\n   ' + d.join('\n   ') : ''}`;
    });
    return [
      `Bonjour ${R.nom}, je souhaite commander ${livre ? 'en livraison' : 'à emporter'} :`,
      '',
      ...lignes,
      '',
      `Total : ${euros(totalPanier())}${livre ? ' (sans les frais de livraison)' : ''}`,
      livre ? `Adresse de livraison : ${f.adresse}` : '',
      `${livre ? 'Livraison' : 'Retrait'} : ${f.retrait}`,
      `Prénom : ${f.nom}`,
      f.remarque ? `Remarque : ${f.remarque}` : '',
      '',
      livre ? 'Pouvez-vous me dire le prix de la livraison ? Merci !' : 'Je paie sur place. Merci !',
    ].filter((l, i, a) => l !== '' || (a[i - 1] !== '' && i > 0)).filter(l => l !== null).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  panierDlg.addEventListener('click', e => {
    const q = e.target.closest('[data-ligne-qte]');
    if (q) {
      const i = Number(q.dataset.ligneQte), l = panier[i];
      l.qte = Math.min(20, l.qte + Number(q.dataset.delta)); // 20 au plus, comme dans la fiche
      if (l.qte <= 0) panier.splice(i, 1);
      return sauver();
    }
    const m = e.target.closest('[data-menu-ligne]');
    if (m) {
      const l = panier[Number(m.dataset.menuLigne)];
      if (!l) return;
      panier.splice(panier.indexOf(l), 1);
      ajouterAuPanier(l.id, { ...garderLigne(l), formule: 'menu', boisson: m.dataset.boisson || '' });
      suivre('passage-menu');
      return toast(`${parId[l.id].nom} : ${F.court}`);
    }
    const sug = e.target.closest('[data-suggestion]');
    if (sug) {
      const p = parId[sug.dataset.suggestion];
      if (!ajoutDirect(p)) return ouvrirFiche(p.id);
      ajouterAuPanier(p.id, { ...ligneVide }); return toast(`${p.nom} ajouté`);
    }
    const s = e.target.closest('[data-ligne-suppr]');
    if (s) { panier.splice(Number(s.dataset.ligneSuppr), 1); return sauver(); }
    const fermer = e.target.closest('[data-fermer-panier]');
    if (fermer) {
      /* « Voir la carte » : on referme d'abord, puis on descend à la carte */
      if (fermer.matches('a')) { e.preventDefault(); ensuite = () => $('#carte').scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth' }); }
      return fermerDialog(panierDlg);
    }
    if (e.target.closest('[data-vider]')) { panier = []; commandeEnvoyee = false; sauver(); fermerDialog(panierDlg); return toast(`Merci, à ${auPlusTot(dernierRetrait) ? 'tout de suite' : /^\d/.test(dernierRetrait) ? 'tout à l’heure' : dernierRetrait.split(' ')[0].toLowerCase()} !`); }
    if (e.target.closest('[data-retour]')) { commandeEnvoyee = false; return rendrePanier(); }
    if (e.target.closest('[data-envoyer]')) {
      const form = $('[data-commande]', panierDlg);
      const errEnvoi = $('#err-envoi', panierDlg);
      errEnvoi.hidden = true;
      // Anti-robot : le champ piège doit rester vide et un humain met au moins 3 s à remplir
      if (form.site.value || Date.now() - panierOuvertA < 3000) {
        errEnvoi.textContent = 'Appuyez encore une fois sur « Envoyer ma commande ».';
        errEnvoi.hidden = false;
        return;
      }
      /* À emporter ou livraison : il faut choisir */
      const mode = avecLivraison ? ((form.querySelector('input[name="mode"]:checked') || {}).value || '') : 'emporter';
      if (!mode) {
        const fs = $('[data-groupe-mode]', panierDlg);
        $('#err-mode', panierDlg).hidden = false;
        fs.classList.add('invalide');
        $('input', fs).focus({ preventScroll: true });
        fs.scrollIntoView({ block: 'center', behavior: mouvementReduit ? 'auto' : 'smooth' });
        return;
      }
      const nom = form.nom.value.trim().replace(/\s+/g, ' ');
      if (!verifierChamp(form.nom, /^[\p{L}][\p{L}' -]{1,39}$/u.test(nom))) { form.nom.focus(); return; }
      const adresse = mode === 'livraison' ? form.adresse.value.trim().replace(/\s+/g, ' ') : '';
      if (mode === 'livraison' && !verifierChamp(form.adresse, adresse.length >= 6 && /\p{L}/u.test(adresse))) { form.adresse.focus(); return; }
      // Le panier est resté ouvert : « dès que possible » est recalculé, une heure passée est à rechoisir
      const possible = retraitPossible(form.retrait.value, creneauxRetrait()), passee = form.retrait.value;
      majRetrait();
      if (!possible && !(auPlusTot(passee) && auPlusTot(form.retrait.value))) {
        errEnvoi.textContent = `${auPlusTot(passee) ? 'Il est trop tard pour tout de suite' : `L’heure choisie (${passee}) n’est plus possible`}. Vérifiez la nouvelle heure, puis appuyez à nouveau.`;
        errEnvoi.hidden = false;
        form.retrait.focus();
        return;
      }
      // Une commande par minute au maximum
      const derniere = Number(lire('sept7.dernier-envoi.v1', 0));
      const attente = Math.ceil((60000 - (Date.now() - derniere)) / 1000);
      if (attente > 0) {
        errEnvoi.textContent = `Une commande vient d’être envoyée. Patientez ${attente} s avant d’en envoyer une autre, ou appelez-nous.`;
        errEnvoi.hidden = false;
        return;
      }
      const f = { nom, mode, adresse, retrait: form.retrait.value, remarque: form.remarque.value.trim() };
      dernierRetrait = f.retrait;
      ecrire('sept7.dernier-envoi.v1', Date.now());
      if (parWhatsApp) {
        window.open(`https://wa.me/${R.whatsapp}?text=${encodeURIComponent(messageWhatsApp(f))}`, '_blank', 'noopener');
        suivre('commande-whatsapp');
      } else {
        dernierRecap = { retrait: f.retrait.replace(/^Dès que possible \((vers [^)]+)\)$/, 'dès que possible, $1'), texte: messageWhatsApp(f).split('\n').slice(2).join('\n') };
        suivre('commande-telephone');
      }
      ecrire(CLE_DERNIERE, { date: Date.now(), lignes: panier.map(({ id, ...l }) => ({ id, ...garderLigne(l) })) });
      commandeEnvoyee = true;
      rendrePanier();
    }
  });
  panierDlg.addEventListener('input', e => {
    const form = e.target.closest('[data-commande]'); if (!form) return;
    brouillon.nom = form.nom.value; brouillon.retrait = form.retrait.value; brouillon.remarque = form.remarque.value;
    if (form.adresse) brouillon.adresse = form.adresse.value;
    if (e.target.name === 'nom' && e.target.value.trim().length >= 2) verifierChamp(e.target, true);
    if (e.target.name === 'adresse' && e.target.value.trim().length >= 6) verifierChamp(e.target, true);
    garderBrouillon();
  });
  panierDlg.addEventListener('change', e => {
    if (e.target.name === 'retrait') { brouillon.retrait = e.target.value; garderBrouillon(); }
    if (e.target.name === 'mode') {
      brouillon.mode = e.target.value; garderBrouillon();
      const fs = $('[data-groupe-mode]', panierDlg);
      $('#err-mode', panierDlg).hidden = true;
      fs.classList.remove('invalide');
      majMode();
    }
  });

  /* ---------- Toast ---------- */
  let minuteurToast;
  function toast(txt, { panier = false } = {}) {
    const t = $('[data-toast]');
    const hote = fiche.open ? fiche : panierDlg.open ? panierDlg : document.body;
    if (t.parentElement !== hote) { t.classList.remove('visible'); hote.append(t); void t.offsetWidth; }
    const pied = $('.panier-pied, .fiche-pied', hote);
    if (pied) t.style.setProperty('--pied', `${pied.offsetHeight}px`);
    t.innerHTML = `${icone('check')}<span>${echap(txt)}</span>${panier ? '<button class="toast-action" type="button" data-ouvrir-panier>Voir le panier</button>' : ''}`;
    t.classList.toggle('avec-action', panier);
    t.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove('visible'), panier ? 4500 : 2400);
  }

  /* ---------- Barre de navigation basse : rubrique active ---------- */
  function majNavBasse() {
    const milieu = window.innerHeight * .45;
    const passe = sel => { const el = $(sel); return !!el && el.getBoundingClientRect().top <= milieu; };
    const ici = passe('#infos') ? 'infos' : passe('#carte') ? 'carte' : 'haut';
    $$('[data-nav-basse]').forEach(l => {
      l.classList.toggle('actif', l.dataset.navBasse === ici);
      if (l.dataset.navBasse === ici) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
  }

  /* ---------- Délégation globale ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-plat]');
    if (b) { e.preventDefault(); return ouvrirFiche(b.dataset.plat, b.dataset.formule); }
    const r = e.target.closest('[data-aller-rayon]');
    if (r) { e.preventDefault(); return allerAuRayon(r.dataset.allerRayon); }
    if (e.target.closest('[data-ouvrir-panier]')) { suivre('ouverture-panier'); rendrePanier(); return ouvrirDialog(panierDlg); }
  });

  /* En-tête : un trait dès qu'on quitte le haut de page */
  const entete = $('#entete');
  const surDefilement = () => entete.classList.toggle('plein', window.scrollY > 10);
  window.addEventListener('scroll', surDefilement, { passive: true });

  /* ---------- Démarrage ---------- */
  rendreFiltres();
  rendreCarte();
  rendreHoraires();
  majStatut();
  majCompteurs();
  rendrePanier();
  rendreReprise();
  brancherCarte();
  /* Suivi des contacts : appel, itinéraire */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.startsWith('tel:')) suivre('appel');
    else if (a.href.includes('google.com/maps')) suivre('itineraire');
  });
  majNavBasse();
  surDefilement();
  /* Chaque minute, et au retour sur la page (après WhatsApp par exemple) : ouvert ou fermé, jour, heures proposées */
  let jourAffiche = maintenantParis().jour;
  const rafraichir = () => {
    majStatut();
    const { jour } = maintenantParis();
    if (jour !== jourAffiche) { jourAffiche = jour; rendreHoraires(); }
    const liste = $('#c-retrait', panierDlg);
    if (liste && document.activeElement !== liste && (auPlusTot(liste.value) || retraitPossible(liste.value, creneauxRetrait()))) majRetrait();
  };
  setInterval(rafraichir, 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) rafraichir(); });

  calerHistorique();

  /* Pour les tests */
  window.__sept7 = { statut, creneauxRetrait, messageWhatsApp, panier: () => panier };
})();
