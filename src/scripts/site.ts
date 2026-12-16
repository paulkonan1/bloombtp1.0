// Comportements communs : menu, carrousels, onglets, galerie. Aucune bibliothèque.

const bureau = window.matchMedia('(min-width: 1100px)');

// --- Provenance des visiteurs ------------------------------------------
// Retenue le temps de la visite (onglet), pour l'indiquer dans les demandes de contact.
// Rien n'est envoyé ailleurs ni gardé après la fermeture de l'onglet.
function noterProvenance(): void {
  try {
    if (!sessionStorage.getItem('provenance')) {
      const campagne = new URLSearchParams(location.search).get('utm_source');
      let source = campagne ? `Campagne : ${campagne.slice(0, 60)}` : 'Accès direct ou favori';
      if (!campagne && document.referrer) {
        const hote = new URL(document.referrer).hostname.replace(/^www\./, '');
        if (hote !== location.hostname) {
          const connus: [RegExp, string][] = [
            [/(^|\.)google\./, 'Recherche Google'],
            [/(^|\.)bing\.com$/, 'Recherche Bing'],
            [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'Facebook'],
            [/(^|\.)instagram\.com$/, 'Instagram'],
            [/(^|\.)tiktok\.com$/, 'TikTok'],
            [/(^|\.)linkedin\.com$|(^|\.)lnkd\.in$/, 'LinkedIn'],
            [/(^|\.)(whatsapp\.com|wa\.me)$/, 'WhatsApp'],
            [/(^|\.)(x\.com|twitter\.com|t\.co)$/, 'X (Twitter)'],
            [/(^|\.)youtube\.com$/, 'YouTube'],
          ];
          source = connus.find(([motif]) => motif.test(hote))?.[1] ?? `Site ${hote}`;
        }
      }
      sessionStorage.setItem('provenance', source);
    }
    // La dernière page vue avant le formulaire de contact.
    if (!location.pathname.startsWith('/contact')) sessionStorage.setItem('page-precedente', location.pathname);
  } catch {
    // Stockage indisponible (navigation privée stricte) : la provenance restera inconnue.
  }
}
noterProvenance();

// --- Menu -------------------------------------------------------------
function initMenu(): void {
  const entete = document.querySelector<HTMLElement>('[data-entete]');
  if (!entete) return;
  const nav = entete.querySelector<HTMLElement>('[data-nav]');
  const burger = entete.querySelector<HTMLButtonElement>('[data-burger]');
  const burgerTexte = entete.querySelector<HTMLElement>('[data-burger-texte]');
  const boutons = [...entete.querySelectorAll<HTMLButtonElement>('[data-menu]')];
  const panneau = (b: HTMLButtonElement) => document.getElementById(b.getAttribute('aria-controls') ?? '');

  const fermer = (b: HTMLButtonElement) => {
    b.setAttribute('aria-expanded', 'false');
    panneau(b)?.setAttribute('hidden', '');
  };
  const fermerTout = () => boutons.forEach(fermer);

  boutons.forEach((b) => {
    b.addEventListener('click', () => {
      const ouvert = b.getAttribute('aria-expanded') === 'true';
      if (bureau.matches) fermerTout();
      if (ouvert) return fermer(b);
      b.setAttribute('aria-expanded', 'true');
      panneau(b)?.removeAttribute('hidden');
    });
  });

  const basculerNav = (ouvrir: boolean) => {
    if (!nav || !burger) return;
    nav.toggleAttribute('data-ouvert', ouvrir);
    burger.setAttribute('aria-expanded', String(ouvrir));
    if (burgerTexte) burgerTexte.textContent = ouvrir ? 'Fermer' : 'Menu';
    if (!ouvrir) fermerTout();
  };
  burger?.addEventListener('click', () => basculerNav(burger.getAttribute('aria-expanded') !== 'true'));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const ouvert = boutons.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (ouvert) {
      fermer(ouvert);
      ouvert.focus();
    } else if (burger?.getAttribute('aria-expanded') === 'true') {
      basculerNav(false);
      burger.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (bureau.matches && !entete.contains(e.target as Node)) fermerTout();
  });
  entete.addEventListener('focusout', (e) => {
    const vers = e.relatedTarget as Node | null;
    if (bureau.matches && vers && !entete.contains(vers)) fermerTout();
  });
  bureau.addEventListener('change', () => basculerNav(false));
}

// --- Carrousels -------------------------------------------------------
function initCarrousels(): void {
  document.querySelectorAll<HTMLElement>('[data-carrousel]').forEach((racine) => {
    const piste = racine.querySelector<HTMLElement>('[data-piste]');
    const prec = racine.querySelector<HTMLButtonElement>('[data-prec]');
    const suiv = racine.querySelector<HTMLButtonElement>('[data-suiv]');
    const jauge = racine.querySelector<HTMLElement>('[data-jauge]');
    if (!piste) return;

    const pas = () => {
      const carte = piste.firstElementChild as HTMLElement | null;
      if (!carte) return piste.clientWidth;
      const ecart = parseFloat(getComputedStyle(piste).columnGap) || 0;
      return carte.getBoundingClientRect().width + ecart;
    };
    const maj = () => {
      const max = piste.scrollWidth - piste.clientWidth;
      const x = piste.scrollLeft;
      if (prec) prec.disabled = x <= 1;
      if (suiv) suiv.disabled = x >= max - 1;
      racine.toggleAttribute('data-fixe', max <= 1);
      if (jauge) {
        const part = piste.scrollWidth ? piste.clientWidth / piste.scrollWidth : 1;
        jauge.style.width = `${Math.min(100, part * 100)}%`;
        jauge.style.marginLeft = `${max > 0 ? (x / max) * (100 - part * 100) : 0}%`;
      }
    };
    const aller = (sens: number) => piste.scrollBy({ left: sens * pas(), behavior: 'smooth' });

    prec?.addEventListener('click', () => aller(-1));
    suiv?.addEventListener('click', () => aller(1));
    piste.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); aller(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); aller(-1); }
    });
    piste.addEventListener('scroll', maj, { passive: true });
    new ResizeObserver(maj).observe(piste);
    maj();
  });
}

// --- Onglets ----------------------------------------------------------
function initOnglets(): void {
  document.querySelectorAll<HTMLElement>('[data-onglets]').forEach((racine) => {
    const onglets = [...racine.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const activer = (cible: HTMLButtonElement, focus = false) => {
      onglets.forEach((o) => {
        const actif = o === cible;
        o.setAttribute('aria-selected', String(actif));
        o.tabIndex = actif ? 0 : -1;
        document.getElementById(o.getAttribute('aria-controls') ?? '')?.toggleAttribute('hidden', !actif);
      });
      if (focus) cible.focus();
    };
    onglets.forEach((o, i) => {
      o.addEventListener('click', () => activer(o));
      o.addEventListener('keydown', (e) => {
        const n = onglets.length;
        const vers =
          e.key === 'ArrowRight' ? (i + 1) % n :
          e.key === 'ArrowLeft' ? (i - 1 + n) % n :
          e.key === 'Home' ? 0 :
          e.key === 'End' ? n - 1 : -1;
        if (vers < 0) return;
        e.preventDefault();
        activer(onglets[vers], true);
      });
    });
  });
}

// --- Galerie ----------------------------------------------------------
function initGaleries(): void {
  document.querySelectorAll<HTMLElement>('[data-galerie]').forEach((racine) => {
    const vignettes = [...racine.querySelectorAll<HTMLButtonElement>('[data-vignette]')];
    const boite = racine.querySelector<HTMLDialogElement>('dialog');
    const image = boite?.querySelector<HTMLImageElement>('[data-grande]');
    const compteur = boite?.querySelector<HTMLElement>('[data-compteur]');
    if (!boite || !image || !vignettes.length) return;
    let courant = 0;

    const montrer = (i: number) => {
      courant = (i + vignettes.length) % vignettes.length;
      const v = vignettes[courant];
      image.src = v.dataset.src ?? '';
      image.alt = v.dataset.alt ?? '';
      if (compteur) compteur.textContent = `Photo ${courant + 1} sur ${vignettes.length}`;
    };
    vignettes.forEach((v, i) => v.addEventListener('click', () => { montrer(i); boite.showModal(); }));
    boite.querySelector('[data-fermer]')?.addEventListener('click', () => boite.close());
    boite.querySelector('[data-prec]')?.addEventListener('click', () => montrer(courant - 1));
    boite.querySelector('[data-suiv]')?.addEventListener('click', () => montrer(courant + 1));
    boite.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') montrer(courant + 1);
      if (e.key === 'ArrowLeft') montrer(courant - 1);
    });
    boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); });
    boite.addEventListener('close', () => vignettes[courant]?.focus());
  });
}

initMenu();
initCarrousels();
initOnglets();
initGaleries();
