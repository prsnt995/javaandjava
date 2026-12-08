// Conditional Popover API polyfill for older browsers
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

/* ==========================================================================
   1. Responsive Navigation (Single semantic tree: Popover narrow / Inline wide)
   ========================================================================== */
const header = document.getElementById('site-header');
const headerInner = document.getElementById('header-inner');
const siteMenu = document.getElementById('site-menu');
let lastCollapsedWidth = 0;
let isSyncingNav = false;

function syncNavigationLayout() {
  if (!header || !headerInner || !siteMenu || isSyncingNav) return;

  isSyncingNav = true;
  const isCurrentlyWide = header.classList.contains('is-wide');
  const currentWidth = headerInner.clientWidth;

  if (!isCurrentlyWide && currentWidth <= lastCollapsedWidth && currentWidth < 540) {
    isSyncingNav = false;
    return;
  }

  const wasOpen =
    !isCurrentlyWide &&
    (siteMenu.matches(':popover-open') || siteMenu.classList.contains(':popover-open'));

  header.classList.add('is-measuring');
  header.classList.remove('is-stacked');
  header.classList.add('is-wide');
  siteMenu.removeAttribute('popover');

  const fitsSingleRow = headerInner.scrollWidth <= headerInner.clientWidth;

  if (fitsSingleRow) {
    lastCollapsedWidth = 0;
  } else if (currentWidth >= 540) {
    header.classList.add('is-stacked');
    lastCollapsedWidth = 0;
  } else {
    header.classList.remove('is-wide');
    siteMenu.setAttribute('popover', 'auto');
    lastCollapsedWidth = currentWidth;
    if (wasOpen && typeof siteMenu.showPopover === 'function') {
      try {
        siteMenu.showPopover();
      } catch {
        // Ignore if popover cannot be shown
      }
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove('is-measuring');
    isSyncingNav = false;
  });
}

if (header && headerInner && siteMenu) {
  syncNavigationLayout();

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready.then(() => syncNavigationLayout());
  }

  if (typeof ResizeObserver !== 'undefined') {
    const navObserver = new ResizeObserver(() => syncNavigationLayout());
    navObserver.observe(headerInner);
  } else {
    window.addEventListener('resize', syncNavigationLayout);
  }

  // Close mobile popover menu automatically on navigation
  siteMenu.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    if (!header.classList.contains('is-wide') && typeof siteMenu.hidePopover === 'function') {
      try {
        if (siteMenu.matches(':popover-open') || siteMenu.classList.contains(':popover-open')) {
          siteMenu.hidePopover();
        }
      } catch {
        // Safe fallback
      }
    }
  });
}

/* ==========================================================================
   2. Native <dialog> Modals (Privacy Policy, Terms of Use & BCI Disclaimer)
   ========================================================================== */
const LEGAL_DOCS = {
  privacy: {
    eyebrow: 'Legal Notice • Data Protection',
    title: 'Privacy Policy',
    paragraphs: [
      'Jawa & Jawa, Advocates & Solicitors respects the privacy of visitors to this website (jawaandjawa.com). This website operates strictly as an informational resource and does not use invasive tracking cookies or sell visitor information.',
      'When you voluntarily contact our chambers via WhatsApp (+91 9034680524 / +91 9896124668), telephone, or email (Jawaandjawaadvocates@gmail.com), any contact particulars or brief matter summary you provide are used solely for conflict screening, responding to your consultation request, and coordinating appointments.'
    ],
    sections: [
      {
        heading: 'Key Privacy Practices',
        items: [
          'Do not transmit confidential, privileged, or sensitive case records until conflict checks are completed and a formal engagement is confirmed.',
          'Information shared during a preliminary inquiry is retained only as reasonably required to manage communication or statutory record-keeping under Indian law.',
          'You may request correction or deletion of preliminary contact details by writing to Jawaandjawaadvocates@gmail.com.'
        ]
      }
    ]
  },
  terms: {
    eyebrow: 'Legal Notice • Website Governance',
    title: 'Terms of Use',
    paragraphs: [
      'By accessing and using this website of Jawa & Jawa, Advocates & Solicitors (jawaandjawa.com), you agree to the following terms governed by the laws of the Republic of India and the rules of the Bar Council of India.',
      'All content, practice summaries, and informational legal updates on this website are provided strictly for general awareness and must not be relied upon as legal advice or as a substitute for formal counsel.'
    ],
    sections: [
      {
        heading: 'Conditions of Use',
        items: [
          'Accessing this website or contacting the chambers through listed links does not create an advocate-client relationship.',
          'All text, brand marks, and materials on this website are the intellectual property of Jawa & Jawa, Advocates & Solicitors and may not be reproduced for commercial or promotional use without prior written consent.',
          'Any disputes arising out of access to or use of this website shall be subject to the exclusive jurisdiction of competent courts in India.'
        ]
      }
    ]
  },
  disclaimer: {
    eyebrow: 'Legal Notice • General Disclaimer',
    title: 'Disclaimer',
    paragraphs: [
      'The contents of this website (jawaandjawa.com) are provided strictly for general informational purposes regarding Jawa & Jawa, Advocates & Solicitors, its chambers leadership, and practice areas.',
      'Nothing on this website constitutes formal legal advice, a legal opinion, or an assurance regarding the outcome of any matter.'
    ],
    sections: [
      {
        heading: 'Important Notice for Visitors',
        items: [
          'Viewing this website or initiating an inquiry via WhatsApp, phone, or email does not create an advocate-client relationship.',
          'Please refrain from sending confidential, privileged, or sensitive case records until conflict clearance and formal engagement are confirmed.',
          'Legal outcomes depend on the specific facts, statutory framework, and competent forum of each matter.'
        ]
      }
    ]
  }
};

const detailDialog = document.getElementById('detail-dialog');
const detailEyebrow = document.getElementById('detail-dialog-eyebrow');
const detailTitle = document.getElementById('detail-dialog-title');
const detailBody = document.getElementById('detail-dialog-body');

function renderLegalDialog(data) {
  if (!detailDialog || !detailEyebrow || !detailTitle || !detailBody) return;

  detailEyebrow.textContent = data.eyebrow;
  detailTitle.textContent = data.title;
  detailBody.replaceChildren();

  for (const text of data.paragraphs || []) {
    const p = document.createElement('p');
    p.textContent = text;
    detailBody.appendChild(p);
  }

  for (const sec of data.sections || []) {
    const heading = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = sec.heading;
    heading.appendChild(strong);
    detailBody.appendChild(heading);

    const ul = document.createElement('ul');
    for (const item of sec.items) {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    }
    detailBody.appendChild(ul);
  }

  detailDialog.showModal();
}

document.querySelectorAll('[data-legal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const data = LEGAL_DOCS[btn.dataset.legal];
    if (data) renderLegalDialog(data);
  });
});

document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.openDialog);
    if (target && typeof target.showModal === 'function') {
      target.showModal();
    }
  });
});

document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.closest('dialog')?.close('dismiss');
  });
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) dialog.close('backdrop');
    });
  }
});

/* ==========================================================================
   3. Contact Page: WhatsApp Topic Selector (+ ?topic= URL preselection)
   ========================================================================== */
const whatsappCta = document.getElementById('whatsapp-cta');
const selectedTopicNote = document.getElementById('selected-topic-note');
const topicPills = Array.from(document.querySelectorAll('.topic-pill'));

function updateWhatsAppTopic(topicName) {
  if (!topicName) return;

  topicPills.forEach((pill) => {
    const isMatch = pill.dataset.topic === topicName;
    pill.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
  });

  if (selectedTopicNote) {
    selectedTopicNote.replaceChildren();
    selectedTopicNote.append('Inquiry topic: ');
    const strong = document.createElement('strong');
    strong.textContent = topicName;
    selectedTopicNote.appendChild(strong);
  }

  if (whatsappCta) {
    const msg = `Hello, I would like to request a consultation with Jawa & Jawa Advocates regarding ${topicName}.`;
    whatsappCta.href = `https://wa.me/919034680524?text=${encodeURIComponent(msg)}`;
  }
}

if (topicPills.length > 0) {
  topicPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      updateWhatsAppTopic(pill.dataset.topic);
    });
  });

  const urlTopic = new URLSearchParams(window.location.search).get('topic');
  if (urlTopic) {
    updateWhatsAppTopic(urlTopic);
  }
}

/* ==========================================================================
   3b. Top-Right Book an Appointment Dialog
   ========================================================================== */
const apptTopic = document.getElementById('appt-topic');
const apptDate = document.getElementById('appt-date');
const apptWaBtn = document.getElementById('appt-whatsapp-btn');

if (apptTopic && apptWaBtn) {
  const syncApptLink = () => {
    const topic = apptTopic.value || 'General Legal Consultation';
    const dateVal = apptDate?.value ? ` (Preferred date: ${apptDate.value})` : '';
    const msg = `Hello, I would like to book an appointment with Jawa & Jawa regarding ${topic}${dateVal}.`;
    apptWaBtn.href = `https://wa.me/919034680524?text=${encodeURIComponent(msg)}`;
  };
  apptTopic.addEventListener('change', syncApptLink);
  apptDate?.addEventListener('input', syncApptLink);
  syncApptLink();
}

/* ==========================================================================
   4. Insights Page: Category Filter + Live Keyword Search
   ========================================================================== */
const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
const insightCards = Array.from(document.querySelectorAll('#insights-list .insight-card'));
const searchInput = document.getElementById('insight-search');
const insightsStatus = document.getElementById('insights-status');
const emptyState = document.getElementById('insights-empty');
const resetFiltersBtn = document.getElementById('reset-insights-btn');

if (insightCards.length > 0 && (filterButtons.length > 0 || searchInput)) {
  let activeCategory = 'all';

  const applyInsightFilters = () => {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    insightCards.forEach((card) => {
      const catMatch = activeCategory === 'all' || card.dataset.category === activeCategory;
      const haystack = (card.dataset.keywords || card.textContent || '').toLowerCase();
      const queryMatch = !query || haystack.includes(query);
      const show = catMatch && queryMatch;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
    if (insightsStatus) {
      insightsStatus.textContent =
        visibleCount === insightCards.length
          ? `Showing all ${visibleCount} legal updates`
          : `Showing ${visibleCount} of ${insightCards.length} legal updates`;
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      applyInsightFilters();
    });
  });

  searchInput?.addEventListener('input', applyInsightFilters);

  resetFiltersBtn?.addEventListener('click', () => {
    activeCategory = 'all';
    if (searchInput) searchInput.value = '';
    filterButtons.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.filter === 'all' ? 'true' : 'false');
    });
    applyInsightFilters();
    searchInput?.focus();
  });
}

/* ==========================================================================
   5. Accessible Hero Carousel (Scroll Snap + Looping + Status Announcements)
   ========================================================================== */
function initCarousel(carousel) {
  const track = carousel.querySelector('.carousel-track');
  const prevBtn = carousel.querySelector('[data-direction="previous"]');
  const nextBtn = carousel.querySelector('[data-direction="next"]');
  const markersNav = carousel.querySelector('.carousel-markers');
  const statusEl = carousel.querySelector('.carousel-status');
  if (!track || !markersNav) return;

  const slides = Array.from(track.children);
  const count = slides.length;
  if (count === 0) return;

  const canLoop = count >= 3;
  if (canLoop && !CSS.supports('order: sibling-count()')) {
    track.style.setProperty('--children-count', String(count));
  }

  const markers = slides.map((slide, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', slide.dataset.markerName || `Go to slide ${idx + 1}`);
    markersNav.appendChild(btn);
    return btn;
  });

  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 0;
  let lastSettled = 0;
  let pendingTarget = null;
  let queuedDirection = 0;
  let ignoreSettleAt = null;
  let isCompensating = false;
  let rafScrollId = 0;
  let debounceTimer = 0;
  let userInitiated = false;

  const getVisualOrder = () => {
    return slides
      .map((el, domIndex) => ({
        domIndex,
        el,
        order: Number(getComputedStyle(el).order) || 0
      }))
      .sort((a, b) => a.order - b.order || a.domIndex - b.domIndex);
  };

  const getNearestDomIndex = () => {
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIndex = 0;
    let bestDist = Infinity;
    for (let i = 0; i < slides.length; i += 1) {
      const slideCenter = slides[i].offsetLeft + slides[i].offsetWidth / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIndex = i;
      }
    }
    return bestIndex;
  };

  const updateMarkers = (activeIdx) => {
    markers.forEach((btn, idx) => {
      if (idx === activeIdx) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
  };

  const withInstantRealign = (anchorIdx, mutator, lockOverflow = true) => {
    const anchorEl = slides[anchorIdx];
    const beforeLeft = anchorEl.offsetLeft;
    const prevSnap = track.style.scrollSnapType;

    isCompensating = true;
    track.style.scrollSnapType = 'none';
    if (lockOverflow) track.style.overflowX = 'hidden';

    mutator();

    const delta = anchorEl.offsetLeft - beforeLeft;
    if (delta !== 0) {
      track.scrollBy({ left: delta, behavior: 'instant' });
    }

    requestAnimationFrame(() => {
      track.style.scrollSnapType = prevSnap;
      if (lockOverflow) {
        requestAnimationFrame(() => {
          track.style.overflowX = '';
          isCompensating = false;
        });
      } else {
        isCompensating = false;
      }
    });
  };

  const scrollToDomIndex = (domIdx) => {
    const slide = slides[domIdx];
    if (!slide) return;
    const targetLeft = slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2;
    const delta = targetLeft - track.scrollLeft;
    if (Math.abs(delta) < 1) {
      pendingTarget = null;
      return;
    }
    ignoreSettleAt = track.scrollLeft;
    track.scrollBy({
      left: delta,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth'
    });
  };

  const applyParking = (index, lockOverflow = true) => {
    if (!canLoop) return;
    const prevProp = track.style.getPropertyValue('--current');
    const nextProp = String(index);
    if (prevProp === nextProp) return;
    withInstantRealign(index, () => {
      track.style.setProperty('--current', nextProp);
    }, lockOverflow);
  };

  const handleSettle = () => {
    if (isCompensating) return;
    if (ignoreSettleAt !== null && Math.abs(track.scrollLeft - ignoreSettleAt) < 2) {
      ignoreSettleAt = null;
      return;
    }
    ignoreSettleAt = null;

    const settledIdx = getNearestDomIndex();
    if (pendingTarget !== null && settledIdx !== pendingTarget) {
      return;
    }
    pendingTarget = null;
    current = settledIdx;
    updateMarkers(current);

    const hadQueued = queuedDirection !== 0;
    applyParking(current, !hadQueued);

    if (userInitiated && current !== lastSettled && statusEl) {
      statusEl.textContent = `Slide ${current + 1} of ${count}`;
    }
    lastSettled = current;

    if (hadQueued) {
      const dir = queuedDirection;
      queuedDirection = 0;
      stepBy(dir);
    }
  };

  const stepBy = (dir) => {
    userInitiated = true;
    if (track.style.getPropertyValue('--current') === 'initial') {
      queuedDirection = dir;
      return;
    }

    const baseIdx = pendingTarget !== null ? pendingTarget : getNearestDomIndex();
    const visual = getVisualOrder();
    const pos = visual.findIndex((item) => item.domIndex === baseIdx);
    const nextPos = pos + dir;

    if (nextPos >= 0 && nextPos < visual.length) {
      const targetIdx = visual[nextPos].domIndex;
      pendingTarget = targetIdx;
      updateMarkers(targetIdx);
      scrollToDomIndex(targetIdx);
    }
  };

  prevBtn?.addEventListener('click', () => stepBy(-1));
  nextBtn?.addEventListener('click', () => stepBy(1));

  markers.forEach((btn, targetIdx) => {
    btn.addEventListener('click', () => {
      userInitiated = true;
      const baseIdx = pendingTarget !== null ? pendingTarget : getNearestDomIndex();
      if (targetIdx === baseIdx) return;

      pendingTarget = targetIdx;
      updateMarkers(targetIdx);

      if (canLoop) {
        withInstantRealign(baseIdx, () => {
          track.style.setProperty('--current', 'initial');
        }, false);
      }

      scrollToDomIndex(targetIdx);
    });
  });

  track.addEventListener('scroll', () => {
    if (isCompensating) return;
    userInitiated = true;
    if (pendingTarget === null && !rafScrollId) {
      rafScrollId = requestAnimationFrame(() => {
        rafScrollId = 0;
        const nearest = getNearestDomIndex();
        if (nearest !== current) {
          current = nearest;
          updateMarkers(current);
        }
      });
    }

    if (!('onscrollend' in window)) {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(handleSettle, 120);
    }
  }, { passive: true });

  if ('onscrollend' in window) {
    track.addEventListener('scrollend', handleSettle);
  }

  current = getNearestDomIndex();
  lastSettled = current;
  updateMarkers(current);
  if (canLoop) {
    withInstantRealign(current, () => {
      track.style.setProperty('--current', String(current));
    }, false);
  }
}

document.querySelectorAll('.carousel').forEach(initCarousel);

const yearSpan = document.getElementById('copyright-year');
if (yearSpan) {
  yearSpan.textContent = String(new Date().getFullYear());
}

/* ==========================================================================
   6. Scroll Up/Down Reveal for Sections Below the Front Logo Stage
   ========================================================================== */
const scrollSections = Array.from(document.querySelectorAll('.scroll-reveal'));
if (scrollSections.length > 0 && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('has-scroll-reveal');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-inview', entry.isIntersecting);
      });
    },
    { threshold: 0, rootMargin: '80px 0px 80px 0px' }
  );
  scrollSections.forEach((section) => sectionObserver.observe(section));
}
