/* Vinext's current Link prefetch runtime is unstable; full document links are intentional. */
/* eslint-disable @next/next/no-html-link-for-pages */

import { CheckCircle } from '@phosphor-icons/react';

export default function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <a className={`brand-lockup${dark ? ' brand-lockup-dark' : ''}`} href="/" aria-label="EverydayDone home">
      <CheckCircle className="brand-glyph" size={34} weight="fill" aria-hidden="true" />
      <span className="brand-wordmark">
        <span>Everyday</span>
        <strong>Done</strong>
      </span>
    </a>
  );
}
