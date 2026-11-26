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

document.querySelectorAll('[data-insight]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const data = INSIGHT_DETAILS[btn.dataset.insight];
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

const yearSpan = document.getElementById('copyright-year');
if (yearSpan) {
  yearSpan.textContent = String(new Date().getFullYear());
}
