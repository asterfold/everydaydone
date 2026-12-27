// Public product directory. Keep each product's own website and release status here.
// A product with no href is announced only; do not point users at an unfinished site.
export type Product = {
  name: string;
  category: string;
  description: string;
  icon?: string;
  href?: string;
};

export const products: readonly Product[] = [
  { name: 'Slipnote', category: 'Money', description: 'Scan receipts, organise spending and see what changed from month to month.', icon: '/apps/slipnote.svg', href: 'https://slipnote.everydaydone.app/' },
  { name: 'CutGuide', category: 'Food & cooking', description: 'Identify ingredients and cuts of meat, then discover recipes that suit them.', icon: '/apps/cutguide.svg', href: 'https://cutguide.everydaydone.app/' },
  { name: 'Donebill', category: 'Business', description: 'Create professional invoices and quotes without the paperwork.', icon: '/apps/donebill.svg', href: 'https://donebill.everydaydone.app/' },
  { name: 'Nearlyday', category: 'Lifestyle', description: 'Keep the dates you look forward to close, with countdowns and home-screen widgets.', icon: '/apps/nearlyday.svg', href: 'https://nearlyday.everydaydone.app/' },
  { name: 'Twosill', category: 'Relationships', description: 'Share little moments and stay connected with someone special on your home screen.', icon: '/apps/twosill.png', href: 'https://twosill.everydaydone.app/' },
  { name: 'ReadyRoo', category: 'Learning', description: 'Practise for Australian tests and feel more prepared at your own pace.', icon: '/apps/readyroo.svg', href: 'https://readyroo.everydaydone.app/' },
  { name: 'Tookwell', category: 'Wellbeing', description: 'Keep track of medication routines and set reminders for everyday doses.', icon: '/apps/tookwell.svg', href: 'https://tookwell.everydaydone.app/' },
  { name: 'Gluglet', category: 'Wellbeing', description: 'Build a drinking-water habit and fill your little animal companions as you go.', icon: '/apps/gluglet.svg', href: 'https://gluglet.everydaydone.app/' },
  { name: 'Pokeproof', category: 'Family', description: 'A parent-controlled touch lock to help prevent accidental taps during video playback.' },
];
