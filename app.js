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

function syncNavigationLayout() {
  if (!header || !headerInner || !siteMenu) return;

  const isCurrentlyWide = header.classList.contains('is-wide');
  const currentWidth = headerInner.clientWidth;

  if (!isCurrentlyWide && currentWidth <= lastCollapsedWidth) {
    return;
  }

  const wasOpen =
    !isCurrentlyWide &&
    (siteMenu.matches(':popover-open') || siteMenu.classList.contains(':popover-open'));

  header.classList.add('is-measuring');
  header.classList.add('is-wide');
  siteMenu.removeAttribute('popover');

  const fitsWide = headerInner.scrollWidth <= headerInner.clientWidth;

  if (fitsWide) {
    lastCollapsedWidth = 0;
  } else {
    header.classList.remove('is-wide');
    siteMenu.setAttribute('popover', 'auto');
    lastCollapsedWidth = headerInner.clientWidth;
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
  });
}

if (header && headerInner && siteMenu) {
  syncNavigationLayout();

  if (typeof ResizeObserver !== 'undefined') {
    const navObserver = new ResizeObserver(() => syncNavigationLayout());
    navObserver.observe(header);
    navObserver.observe(siteMenu);
  } else {
    window.addEventListener('resize', syncNavigationLayout);
  }

  siteMenu.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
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

// Track active section in primary navigation
const navLinks = Array.from(document.querySelectorAll('.site-menu a[href^="#"]'));
const trackedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && trackedSections.length > 0) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      const activeId = `#${visible.target.id}`;
      for (const link of navLinks) {
        if (link.getAttribute('href') === activeId) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    },
    {
      rootMargin: '-28% 0px -56% 0px',
      threshold: [0.1, 0.35]
    }
  );

  for (const section of trackedSections) {
    sectionObserver.observe(section);
  }
}

/* ==========================================================================
   2. Native <dialog> Modals (Full Brochure Practice Details & Legal Insights)
   ========================================================================== */
const PRACTICE_DETAILS = {
  'dispute-resolution': {
    eyebrow: '01 | Dispute Resolution',
    title: 'Litigation & Dispute Resolution',
    selectValue: 'Litigation & Dispute Resolution',
    paragraphs: [
      'Representation designed around the facts, the forum and the relief that the client actually needs.'
    ],
    sections: [
      {
        heading: 'Core Services',
        items: [
          'Civil and commercial litigation',
          'High Court and appellate matters',
          'Writ proceedings and constitutional remedies',
          'Interim relief, injunctions and urgent applications',
          'Contractual and business disputes',
          'Property and possession disputes',
          'Recovery, enforcement and execution strategy'
        ]
      },
      {
        heading: 'How We Approach a Dispute',
        items: [
          'Early assessment of jurisdiction, limitation and maintainability',
          'Issue-wise legal research and case-law mapping',
          'Evidence and document review',
          'Pleadings, written submissions and hearing preparation',
          'Negotiation or settlement assessment where appropriate',
          'Post-order strategy and enforcement planning'
        ]
      }
    ],
    callout: 'THE OBJECTIVE: A clear legal route from facts to relief.'
  },
  'corporate-commercial': {
    eyebrow: '02 | Business & Commerce',
    title: 'Corporate & Commercial Advisory',
    selectValue: 'Corporate & Commercial Advisory',
    paragraphs: [
      'Practical legal support for businesses that need contracts, risk management and responsive counsel.',
      'For growing businesses: A legal function does not have to begin with a large in-house team. We can act as external counsel for defined matters or ongoing legal requirements, with advice structured around the business’s stage, risk profile and priorities.'
    ],
    sections: [
      {
        heading: 'Business-Facing Legal Support',
        items: [
          'Commercial agreements and contract drafting',
          'Contract review, negotiation and risk allocation',
          'Legal notices, replies and pre-litigation strategy',
          'Corporate documentation and advisory',
          'Vendor, service and employment documentation',
          'Legal due diligence and issue identification',
          'Retainer-based legal advisory for ongoing matters'
        ]
      }
    ],
    callout: 'ADVISORY • CONTRACTS • RISK • DISPUTES • RETAINER SUPPORT'
  },
  'criminal-law': {
    eyebrow: '03 | Criminal Law',
    title: 'Criminal Litigation & White-Collar Matters',
    selectValue: 'Criminal Litigation & White-Collar Matters',
    paragraphs: [
      'Focused representation in sensitive criminal matters, with emphasis on preparation, procedure and protection of legal rights.'
    ],
    sections: [
      {
        heading: 'Selected Services',
        items: [
          'Criminal complaints, FIR-related strategy and procedural remedies',
          'Bail and anticipatory bail matters',
          'Trial preparation and criminal defence',
          'Quashing and constitutional remedies',
          'Economic offences and white-collar crime advisory',
          'Cybercrime and technology-enabled fraud matters',
          'NDPS and other special-statute litigation',
          'Victim-side representation and legal remedies'
        ]
      }
    ],
    callout: 'CONFIDENTIALITY • PROCEDURAL PRECISION • PREPARED ADVOCACY'
  },
  'civil-property-family': {
    eyebrow: '04 | Personal & Property Matters',
    title: 'Civil, Property & Family Disputes',
    selectValue: 'Civil, Property & Family Disputes',
    paragraphs: [
      'When a legal dispute affects property, relationships or personal rights, the advice must remain practical as well as legally sound.',
      'Where possible, we help clients understand both the legal and practical consequences of each route.'
    ],
    sections: [
      {
        heading: 'Civil & Property',
        items: [
          'Property, possession and title disputes',
          'Partition and inheritance-related matters',
          'Specific performance and injunctions',
          'Recovery and contractual claims',
          'Consumer and service-related disputes'
        ]
      },
      {
        heading: 'Family & Personal',
        items: [
          'Matrimonial and family disputes',
          'Maintenance and related proceedings',
          'Domestic violence-related remedies',
          'Child custody and related proceedings',
          'Strategic settlement and negotiated resolution'
        ]
      }
    ],
    callout: 'PRACTICAL LEGAL ADVICE • CLEAR OPTIONS • FOCUSED RESOLUTION'
  },
  'regulatory-risk': {
    eyebrow: '05 | Specialized Advisory',
    title: 'Regulatory, Compliance & Legal Risk',
    selectValue: 'Regulatory, Compliance & Legal Risk',
    paragraphs: [
      'For organisations and individuals navigating specialised statutes, regulatory exposure or technology-driven legal risk.',
      'A preventative approach: The cost of legal risk is often highest before a dispute reaches court. We help clients identify contractual, procedural and compliance gaps early and build documentation that supports defensible decision-making.'
    ],
    sections: [
      {
        heading: 'Areas of Assistance',
        items: [
          'Regulatory and statutory compliance reviews',
          'Data protection and privacy advisory',
          'Cybercrime and digital evidence-related matters',
          'Internal investigations and legal risk assessment',
          'Legal notices, representations and regulatory responses',
          'Special statutes and sector-specific litigation',
          'Policy, process and documentation review'
        ]
      }
    ],
    callout: 'PREVENTATIVE RISK REVIEW • COMPLIANCE • DEFENSIBLE DOCUMENTATION'
  }
};

const INSIGHT_DETAILS = {
  'bnss-remedies': {
    eyebrow: 'Legal Update • Criminal & BNSS',
    title: 'Statutory Remedies for Non-Registration of Cognizable Offences Under BNSS §§173 & 175',
    paragraphs: [
      'Under the Bharatiya Nagarik Suraksha Sanhita (BNSS), a complainant seeking registration of a First Information Report (FIR) must follow a sequential statutory route before seeking judicial intervention.',
      'Where a police station officer declines to record information disclosing a cognizable offence, Section 173(4) BNSS provides for sending the substance of the information in writing to the Superintendent of Police. Only thereafter, subject to statutory compliance and supporting affidavit, may an application be moved before the Magistrate under Section 175(3) BNSS.'
    ],
    sections: [
      {
        heading: 'Procedural Checklist',
        items: [
          'Prepare a chronological written complaint separating material facts from inferences.',
          'Preserve General Diary / Daily Diary (GD/DD) entry receipts and postal proof of representation under §173(4).',
          'Ensure applications under §175(3) BNSS strictly satisfy affidavit and prior-escalation requirements.'
        ]
      }
    ]
  },
  'section-12a': {
    eyebrow: 'Legal Update • Dispute Resolution',
    title: 'Pre-Institution Mediation Under Section 12A of the Commercial Courts Act',
    paragraphs: [
      'Section 12A of the Commercial Courts Act, 2015 requires plaintiffs in commercial disputes of specified value to exhaust pre-institution mediation prior to instituting a suit, unless the suit contemplates urgent interim relief.',
      'Indian courts examine the nature of the cause of action and pleaded chronology closely to verify whether the claimed urgency is genuine rather than a device to bypass statutory mediation.'
    ],
    sections: [
      {
        heading: 'Practical Takeaways',
        items: [
          'Verify commercial dispute classification and pecuniary jurisdiction early.',
          'Initiate mediation through the competent Legal Services Authority where no urgent interim order is sought.',
          'Substantiate urgent interim injunction applications with clear, contemporaneous documentary records.'
        ]
      }
    ]
  },
  'digital-evidence': {
    eyebrow: 'Legal Update • Corporate & Risk',
    title: 'Digital Evidence Admissibility & Cyber Risk Compliance Under the BSA',
    paragraphs: [
      'Technology-driven disputes, cybercrime complaints, and internal corporate investigations frequently turn on the integrity and admissibility of electronic records.',
      'Under the Bharatiya Sakshya Adhiniyam (BSA), electronic evidence must be accompanied by an appropriate statutory certificate detailing device control, hash/integrity particulars, and manner of production.'
    ],
    sections: [
      {
        heading: 'Risk Mitigation Steps',
        items: [
          'Maintain unaltered logs, metadata, and original electronic storage devices.',
          'Audit internal IT, privacy, and data-handling policies before incidents arise.',
          'Pair contractual risk allocation with incident-response documentation protocols.'
        ]
      }
    ]
  },
  'property-limitation': {
    eyebrow: 'Legal Update • Civil & Property',
    title: 'Early Assessment of Jurisdiction, Limitation & Enforceability in Property Disputes',
    paragraphs: [
      'Before initiating civil or property litigation, careful verification of territorial and pecuniary jurisdiction, statutory limitation periods, and maintainability avoids procedural dismissal and unnecessary delay.',
      'Equally important is post-order enforceability: reliefs such as specific performance, declaration, partition, or possession recovery require aligned factual pleadings and verified title records.'
    ],
    sections: [
      {
        heading: 'Pre-Filing Assessment',
        items: [
          'Compile the complete chain of title deeds, mutation records, and possession evidence.',
          'Evaluate interim injunction grounds to preserve status quo pending adjudication.',
          'Assess negotiated family or commercial settlement options alongside formal litigation.'
        ]
      }
    ]
  }
};

const detailDialog = document.getElementById('detail-dialog');
const detailEyebrow = document.getElementById('detail-dialog-eyebrow');
const detailTitle = document.getElementById('detail-dialog-title');
const detailBody = document.getElementById('detail-dialog-body');
const detailCta = document.getElementById('detail-dialog-cta');
const whatsappCta = document.getElementById('whatsapp-cta');
const selectedTopicNote = document.getElementById('selected-topic-note');
const topicPills = Array.from(document.querySelectorAll('.topic-pill'));

function renderDialogContent(data, includePracticeCta) {
  if (!detailDialog || !detailEyebrow || !detailTitle || !detailBody || !detailCta) return;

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

  if (data.callout) {
    const callout = document.createElement('p');
    callout.className = 'dialog-callout';
    callout.textContent = data.callout;
    detailBody.appendChild(callout);
  }

  if (includePracticeCta && data.selectValue) {
    detailCta.hidden = false;
    detailCta.dataset.selectPractice = data.selectValue;
  } else {
    detailCta.hidden = true;
    delete detailCta.dataset.selectPractice;
  }

  detailDialog.showModal();
}

document.querySelectorAll('[data-practice]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const data = PRACTICE_DETAILS[btn.dataset.practice];
    if (data) renderDialogContent(data, true);
  });
});

const LEGAL_DOCS = {
  privacy: {
    eyebrow: 'Legal Notice • Data Protection',
    title: 'Privacy Policy',
    paragraphs: [
      'Jawa & Jawa, Advocates & Solicitors respects the privacy of visitors to this website. This website operates strictly as an informational resource and does not use invasive tracking cookies or sell visitor information.',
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
      'By accessing and using this website of Jawa & Jawa, Advocates & Solicitors, you agree to the following terms governed by the laws of the Republic of India and the rules of the Bar Council of India.',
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
  }
};

document.querySelectorAll('[data-insight]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const data = INSIGHT_DETAILS[btn.dataset.insight];
    if (data) renderDialogContent(data, false);
  });
});

document.querySelectorAll('[data-legal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const data = LEGAL_DOCS[btn.dataset.legal];
    if (data) renderDialogContent(data, false);
  });
});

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

topicPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    updateWhatsAppTopic(pill.dataset.topic);
  });
});

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-select-practice]');
  if (!trigger) return;
  const practiceName = trigger.dataset.selectPractice;
  const wasInDialog = Boolean(detailDialog?.open);
  if (wasInDialog) {
    detailDialog.close();
  }
  updateWhatsAppTopic(practiceName);
  if (wasInDialog) {
    requestAnimationFrame(() => {
      document.getElementById('contact')?.scrollIntoView();
      whatsappCta?.focus({ preventScroll: true });
    });
  }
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
   3. Insights Category Filter
   ========================================================================== */
const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
const insightCards = Array.from(document.querySelectorAll('#insights-list .insight-card'));

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const category = btn.dataset.filter;
    filterButtons.forEach((b) => {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });

    insightCards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.hidden = !match;
    });
  });
});

/* ==========================================================================
   4. Accessible Hero Carousel (Scroll Snap + Looping + Status Announcements)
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

  // Build marker buttons from slide metadata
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

  // Silent initial state sync: measure Slide 1 before parking Slide 4 to order: -1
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
