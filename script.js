/**
 * PORTFOLIO NOLAN POISSON
 * Navigation accessible, filtrage des projets, modale de détail,
 * copie des coordonnées et apparitions discrètes au défilement.
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const announcer = document.getElementById('a11y-announcer');

  function announce(message) {
    if (!announcer) return;
    announcer.textContent = '';
    requestAnimationFrame(() => {
      announcer.textContent = message;
    });
  }

  // Active la classe permettant le reveal progressif sans masquer le contenu si JS est désactivé
  document.documentElement.classList.add('js-ready');

  // ==========================================================================
  // 1. HEADER AU SCROLL & MENU MOBILE ACCESSIBLE
  // ==========================================================================
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');
  const navItems = document.querySelectorAll('.nav-item');

  function updateHeaderState() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  function setDrawerState(isOpen, restoreFocus = false) {
    if (!mobileToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('open', isOpen);
    mobileToggle.classList.toggle('active', isOpen);
    mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobileToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
    );
    mobileDrawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    if (isOpen) {
      mobileDrawer.removeAttribute('inert');
      document.body.style.overflow = 'hidden';
      const firstLink = mobileDrawer.querySelector('.drawer-link');
      if (firstLink) firstLink.focus();
    } else {
      mobileDrawer.setAttribute('inert', '');
      document.body.style.overflow = '';
      if (restoreFocus) mobileToggle.focus();
    }
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('open');
      setDrawerState(!isOpen);
    });

    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        setDrawerState(false, true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && mobileDrawer.classList.contains('open')) {
        setDrawerState(false);
      }
    });
  }

  // Suivi de la section active dans la barre de navigation
  const sections = document.querySelectorAll('section[id]');
  if (sections.length && navItems.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          // Les sections formation et qualites-langues rattachent visuellement à Parcours / Veille
          const targetId = id === 'formation' ? 'experiences' : id;
          navItems.forEach((item) => {
            const matches = item.getAttribute('href') === `#${targetId}`;
            item.classList.toggle('active', matches);
            if (matches) {
              item.setAttribute('aria-current', 'location');
            } else {
              item.removeAttribute('aria-current');
            }
          });
        });
      },
      { root: null, rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((section) => spyObserver.observe(section));
  }

  // ==========================================================================
  // 2. APPARITIONS DISCRÈTES AU DÉFILEMENT
  // ==========================================================================
  const revealTargets = document.querySelectorAll(
    '.section-header, .card, .methodo-step, .subsection-header'
  );

  if (revealTargets.length) {
    revealTargets.forEach((el) => {
      // Évite de masquer les éléments déjà dans le Hero ou une modale
      if (el.closest('#hero') || el.closest('#project-modal')) return;
      el.classList.add('reveal');
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
    }
  }

  // ==========================================================================
  // 3. FILTRE DES PROJETS (STAGE CND)
  // ==========================================================================
  const filterPills = document.querySelectorAll('.filter-pill');
  const projectCards = document.querySelectorAll('.project-card');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.getAttribute('data-filter');

      filterPills.forEach((p) => {
        const isActive = p === pill;
        p.classList.toggle('active', isActive);
        p.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      let visibleCount = 0;

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const shouldShow = filter === 'all' || filter === category;

        if (shouldShow) {
          visibleCount += 1;
          card.classList.remove('is-hidden');
          card.classList.add('is-visible');
          if (!prefersReducedMotion) {
            card.classList.add('is-filtering-out');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                card.classList.remove('is-filtering-out');
              });
            });
          } else {
            card.classList.remove('is-filtering-out');
          }
        } else {
          if (prefersReducedMotion) {
            card.classList.add('is-hidden');
            card.classList.remove('is-filtering-out');
          } else {
            card.classList.add('is-filtering-out');
            window.setTimeout(() => {
              if (card.classList.contains('is-filtering-out')) {
                card.classList.add('is-hidden');
              }
            }, 220);
          }
        }
      });

      announce(`${visibleCount} réalisation${visibleCount > 1 ? 's' : ''} affichée${visibleCount > 1 ? 's' : ''}.`);
    });
  });

  // ==========================================================================
  // 4. MODALE DE DÉTAIL TECHNIQUE (ACCESSIBLE AU CLAVIER)
  // ==========================================================================
  const modal = document.getElementById('project-modal');
  const modalBadge = document.getElementById('modal-badge');
  const modalTitle = document.getElementById('modal-title');
  const modalOrg = document.getElementById('modal-org');
  const modalDesc = document.getElementById('modal-description');
  const modalMeta = document.getElementById('modal-meta');
  const modalClose = document.getElementById('modal-close');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalContactBtn = document.getElementById('modal-contact-btn');
  const detailButtons = document.querySelectorAll('.btn-project-detail');

  let lastFocusedTrigger = null;

  const projectsDetails = {
    proj1: {
      title: 'Mise en place du réseau & Câblage de la salle de formation',
      badge: 'Réseaux & Commutation',
      org: 'Commissariat au numérique de défense (CND) · 7 semaines',
      description: `
        <p>Projet initial essentiel permettant de créer un réseau local autonome et sécurisé au sein du CND.</p>
        <h4>Contexte et enjeux opérationnels :</h4>
        <p>Assurer le raccordement physique des postes de formation, isoler le sous-réseau des apprenants et garantir une transmission des flux sans interférence avec les liaisons administratives du site.</p>
        <h4>Missions concrètes exécutées :</h4>
        <ul>
          <li><strong>Câblage physique :</strong> Tirage de câbles cuivre RJ45, cheminement soigné en goulottes et sertissage des connecteurs.</li>
          <li><strong>Brassage en baie :</strong> Raccordement sur bandeaux de brassage et liaison vers les commutateurs HP.</li>
          <li><strong>Configuration active HP :</strong> Paramétrage en ligne de commande (CLI) des switchs et routeurs HP (adresses IP de gestion, trunks 802.1Q).</li>
          <li><strong>Segmentation VLAN :</strong> Création de VLANs dédiés à la formation et application des politiques d'isolation.</li>
          <li><strong>Contrôle de conformité :</strong> Tests de continuité, certification électrique du câblage et tests de connectivité inter-VLAN.</li>
        </ul>
      `,
      meta: ['Câblage RJ45', 'Switchs HP', 'Routeurs HP', 'VLAN', 'Trunk 802.1Q', 'Brassage Baie']
    },
    proj2: {
      title: 'Infrastructure Windows Server sur Hyperviseur Lenovo',
      badge: 'Systèmes & Virtualisation',
      org: 'Commissariat au numérique de défense (CND) · 7 semaines',
      description: `
        <p>Mise en place de l'infrastructure logicielle d'authentification et de stockage pour les formateurs et stagiaires.</p>
        <h4>Contexte et enjeux opérationnels :</h4>
        <p>Exploiter le serveur physique de marque Lenovo disponible au CND via la virtualisation, afin d'héberger les services centraux sans nécessiter de matériels physiques dédiés supplémentaires.</p>
        <h4>Missions concrètes exécutées :</h4>
        <ul>
          <li><strong>Virtualisation :</strong> Déploiement d'une machine virtuelle Windows Server sur l'hyperviseur du serveur Lenovo.</li>
          <li><strong>Active Directory (AD DS) :</strong> Installation du rôle de contrôleur de domaine, création des Unités d'Organisation, utilisateurs et groupes.</li>
          <li><strong>Services Réseau :</strong> Configuration du service DNS pour la résolution locale et du serveur DHCP pour la distribution automatique des adresses IP.</li>
          <li><strong>Serveur de fichiers :</strong> Organisation de partages réseau avec permissions NTFS fines pour formateurs et apprenants.</li>
        </ul>
      `,
      meta: ['Serveur Lenovo', 'Hyperviseur', 'Windows Server 2019', 'Active Directory', 'DHCP', 'DNS', 'Partages NTFS']
    },
    proj3: {
      title: 'Supervision Zabbix & Gestion de tickets avec GLPI',
      badge: 'MCO & Exploitation',
      org: 'Commissariat au numérique de défense (CND) · 7 semaines',
      description: `
        <p>Déploiement des solutions de surveillance en continu et d'assistance aux utilisateurs sur serveur Linux.</p>
        <h4>Contexte et enjeux opérationnels :</h4>
        <p>Garantir le maintien en condition opérationnelle (MCO) de l'infrastructure de formation et structurer un point de contact unique pour la gestion des pannes et demandes d'assistance.</p>
        <h4>Missions concrètes exécutées :</h4>
        <ul>
          <li><strong>Serveur Linux :</strong> Installation et configuration d'un serveur Linux dédié aux services de supervision et helpdesk.</li>
          <li><strong>Déploiement Zabbix :</strong> Configuration du serveur Zabbix et des sondes SNMP pour superviser la disponibilité des switchs HP et des VMs.</li>
          <li><strong>Métriques &amp; Alertes :</strong> Mise en place de seuils d'alerte sur la disponibilité réseau, l'utilisation CPU et l'espace disque.</li>
          <li><strong>Installation de GLPI :</strong> Déploiement de la solution GLPI pour la gestion des tickets d'incidents et l'inventaire du matériel.</li>
        </ul>
      `,
      meta: ['Linux', 'Zabbix', 'Supervision SNMP', 'GLPI', 'Helpdesk IT', 'Maintien Opérationnel']
    },
    proj4: {
      title: 'Passerelle VPN Sécurisée avec OPNsense',
      badge: 'Cybersécurité & Réseau',
      org: 'Commissariat au numérique de défense (CND) · 7 semaines',
      description: `
        <p>Sécurisation des accès distants et isolation périmétrique des flux sensibles.</p>
        <h4>Contexte et enjeux opérationnels :</h4>
        <p>Permettre aux équipes d'administrateurs et aux intervenants d'accéder à distance aux ressources de formation de façon chiffrée, contrôlée et sécurisée.</p>
        <h4>Missions concrètes exécutées :</h4>
        <ul>
          <li><strong>Machine Virtuelle Linux :</strong> Préparation et allocation des ressources pour faire tourner l'environnement de sécurité.</li>
          <li><strong>Pare-feu OPNsense :</strong> Paramétrage de la distribution pare-feu OPNsense et découpage des zones réseau.</li>
          <li><strong>Tunnel VPN :</strong> Mise en place d'un tunnel VPN sécurisé avec échange de certificats et chiffrement des flux.</li>
          <li><strong>Politiques de filtrage :</strong> Écriture des règles de pare-feu et contrôle strict des flux autorisés.</li>
        </ul>
      `,
      meta: ['OPNsense', 'VPN Chiffré', 'VM Linux', 'Pare-feu', 'Filtrage Réseau', 'Cybersécurité']
    }
  };

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function openModal(projId, triggerEl) {
    const data = projectsDetails[projId];
    if (!data || !modal) return;

    lastFocusedTrigger = triggerEl || document.activeElement;

    modalBadge.textContent = data.badge;
    modalTitle.textContent = data.title;
    modalOrg.textContent = data.org;
    modalDesc.innerHTML = data.description;

    modalMeta.innerHTML = '';
    data.meta.forEach((tag) => {
      const li = document.createElement('li');
      li.textContent = tag;
      modalMeta.appendChild(li);
    });

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (modalClose) modalClose.focus();
  }

  function closeModal(restoreFocus = true) {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (restoreFocus && lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
    lastFocusedTrigger = null;
  }

  detailButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-project'), btn);
    });
  });

  if (modalClose) modalClose.addEventListener('click', () => closeModal(true));
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', () => closeModal(true));
  if (modalContactBtn) modalContactBtn.addEventListener('click', () => closeModal(false));

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(true);
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(true);
        return;
      }

      if (e.key === 'Tab') {
        const focusable = getFocusableElements(modal);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // ==========================================================================
  // 5. COPIE DES COORDONNÉES (EMAIL & TÉLÉPHONE)
  // ==========================================================================
  const copyButtons = document.querySelectorAll('.btn-copy');

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        const originalLabel = btn.textContent;
        btn.textContent = 'Copié !';
        btn.classList.add('copied');
        announce(`${value} copié dans le presse-papiers.`);

        window.setTimeout(() => {
          btn.textContent = originalLabel;
          btn.classList.remove('copied');
        }, 2200);
      } catch (err) {
        console.error('Erreur de copie :', err);
        announce('Impossible de copier automatiquement.');
      }
    });
  });

  // ==========================================================================
  // 6. RETOUR EN HAUT
  // ==========================================================================
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }
});
