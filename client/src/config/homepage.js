// Default homepage content. The Super Admin edits these in School Details → Homepage;
// saved values are stored in school_details.homepage and merged over these defaults,
// so any field left empty falls back to the text below.

export const DEFAULT_HOMEPAGE = {
  identity: {
    schoolName: '',
    footerDescription:
      'A caring school for learners from Play Group to Class 10, building knowledge, character and confidence.',
    copyright: 'All rights reserved.',
  },
  nav: {
    items: [
      { label: 'About Us', target: 'about' },
      { label: 'Academics', target: 'academics' },
      { label: 'Activities', target: 'activities' },
      { label: 'Achievements', target: 'achievements' },
      { label: 'Gallery', target: 'gallery' },
      { label: 'Admission', target: 'admission' },
      { label: 'Contact', target: 'contact' },
    ],
    homeLabel: 'Home',
    loginLabel: 'Login',
  },
  hero: {
    badge: 'Play Group to Class 10',
    titleLine1: 'Learning with purpose.',
    titleLine2: 'Growing with values.',
    tagline: 'Academics · Moral values · Sports · Creativity',
    introduction: '',
    primaryCtaLabel: 'Explore our school',
    secondaryCtaLabel: 'Login to portal',
    scrollLabel: 'Discover Ratonpur Central School',
    cardEyebrow: 'A school for',
    cardTitle: 'Play Group to Class 10',
    noImageText: 'School photographs will appear here when published by the school.',
  },
  stages: {
    visible: true,
    items: [
      { label: 'Early Years', value: 'Play Group · Nursery · KG' },
      { label: 'Primary', value: 'Classes 1–5' },
      { label: 'Secondary', value: 'Classes 6–10' },
    ],
  },
  about: {
    visible: true,
    eyebrow: 'About our school',
    title: 'A place to learn and grow',
    emptyText: 'More information about the school will be shared here when it is published.',
  },
  academics: {
    visible: true,
    eyebrow: 'Academics',
    title: 'Learning at every stage',
    description:
      'From the early years through secondary school, the academic programme is shaped around the information shared by the school.',
    stageCards: [
      { title: 'Early Years', range: 'Play Group, Nursery and KG', text: 'A welcoming start to the school journey.' },
      { title: 'Primary', range: 'Classes 1–5', text: 'Building strong foundations for learning.' },
      { title: 'Secondary', range: 'Classes 6–10', text: 'Continuing academic development through Class 10.' },
    ],
    emptyText: 'Additional academic information will be added when published by the school.',
  },
  activities: {
    visible: true,
    eyebrow: 'Beyond the classroom',
    title: 'Activities and events',
    description: 'Published school activities and event photographs are shared here.',
    emptyText: 'School activities will appear here after they are added to the published school information.',
  },
  achievements: {
    visible: true,
    eyebrow: 'Achievements',
    title: 'Recognising progress',
    description: 'Only achievements and awards published by the school are shown.',
    achievementsHeading: 'Achievements',
    awardsHeading: 'Awards and recognition',
    emptyText: 'Achievements and awards will be displayed here when verified information is published.',
  },
  gallery: {
    visible: true,
    eyebrow: 'Photo gallery',
    title: 'Moments from school life',
    description: 'Browse photographs selected and published by the school.',
    emptyTitle: 'No public photographs yet',
    emptyText: 'Published images from School Details will appear in this gallery.',
  },
  why: {
    visible: true,
    eyebrow: 'Why choose our school?',
    title: 'Education with a wider purpose',
    description: 'The school’s stated focus brings together academic learning, moral values, sports and creativity.',
    items: [
      { title: 'Academics', text: 'Supporting learning and knowledge.' },
      { title: 'Moral values', text: 'Making character part of education.' },
      { title: 'Sports', text: 'Including sport in school life.' },
      { title: 'Creativity', text: 'Making room for creative expression.' },
    ],
  },
  news: {
    visible: true,
    eyebrow: 'Latest news',
    title: 'Public announcements',
    description: 'Only notices explicitly marked for the public website are shown.',
    emptyText: 'There are no public announcements at this time.',
  },
  admission: {
    visible: true,
    open: true,
    eyebrow: 'Admission',
    title: 'Apply for admission',
    description:
      'Fill in the form and the school office will contact you about the next steps, documents and admission test dates.',
    highlights: [
      { text: 'Admission open from Play Group to Class 9' },
      { text: 'The office will call you within a few working days' },
      { text: 'Bring the birth certificate and recent photographs when you visit' },
    ],
    classes: [
      { name: 'Play Group' }, { name: 'Nursery' }, { name: 'KG' },
      { name: 'Class 1' }, { name: 'Class 2' }, { name: 'Class 3' }, { name: 'Class 4' }, { name: 'Class 5' },
      { name: 'Class 6' }, { name: 'Class 7' }, { name: 'Class 8' }, { name: 'Class 9' }, { name: 'Class 10' },
    ],
    submitLabel: 'Submit application',
    successTitle: 'Application received',
    successText: 'Thank you. The school office will contact you soon. Please keep your reference number.',
    closedText: 'Online applications are closed at the moment. Please contact the school office for admission information.',
  },
  contact: {
    visible: true,
    eyebrow: 'Contact and location',
    title: 'Get in touch with the school',
    description: 'Official contact information is shown below when it has been provided and published by the school.',
    address: '',
    phone: '',
    email: '',
    website: '',
    websiteLabel: 'Visit school website',
    mapUrl: '',
    emptyText: 'Address, phone number and email have not been published.',
  },
  footer: {
    quickLinksTitle: 'Quick links',
    portalTitle: 'School portal',
    portalText: 'Students, parents, teachers and administrators can sign in to their existing portal.',
    portalLinkLabel: 'Login to portal',
    backToTopLabel: 'Back to top',
  },
};

const isPlainObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

/**
 * Deep-merge saved content over the defaults. Empty strings fall back to the
 * default text; arrays replace the default list as a whole (so items can be removed).
 */
export function mergeHomepage(saved, defaults = DEFAULT_HOMEPAGE) {
  if (!isPlainObject(saved)) return structuredClone(defaults);
  const out = {};
  for (const [key, def] of Object.entries(defaults)) {
    const value = saved[key];
    if (isPlainObject(def)) out[key] = mergeHomepage(value, def);
    else if (Array.isArray(def)) out[key] = Array.isArray(value) ? value : structuredClone(def);
    else if (typeof def === 'boolean') out[key] = typeof value === 'boolean' ? value : def;
    else if (typeof def === 'string') out[key] = typeof value === 'string' && value.trim() !== '' ? value : def;
    else out[key] = value ?? def;
  }
  return out;
}

/** Sections a navigation item can point to. */
export const HOMEPAGE_TARGETS = [
  ['home', 'Top of page'],
  ['about', 'About'],
  ['academics', 'Academics'],
  ['activities', 'Activities'],
  ['achievements', 'Achievements'],
  ['gallery', 'Gallery'],
  ['news', 'News'],
  ['admission', 'Admission form'],
  ['contact', 'Contact'],
];
