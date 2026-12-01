import Link from 'next/link'
import { BrandLockup } from '@/components/brand/BrandLockup'
import { Icon } from '@/components/ui/Icon'
import { CookieSettingsLink } from '@/components/consent/ConsentManager'

// methodology-experience · Story 2.4 — the footer links the methodology.
//
// `next/link` rather than a bare `<a>`: `@next/next/no-html-link-for-pages` (correctly) fails the
// lint for an `<a>` to a page — a full document load where a client-side transition belongs. The
// GitHub link beside it stays an `<a>` because it leaves the site entirely, and the agent-manifest
// links stay `<a>` because they are static files, not routes.
export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="wrap footer__inner">
        <div className="footer__links">
          <BrandLockup compact />
          <Link className="icon-link" href="/methodology">
            <Icon name="book" /> Methodology
          </Link>
          <a className="icon-link" href="https://github.com/danybgoode/golden-frijoles">
            <Icon name="external" /> GitHub
          </a>
          {/* The studio that runs Golden Frijoles; the UTM lets its analytics count visits from here. */}
          <a
            className="icon-link"
            href="https://despachobonsai.com/work/golden-frijoles?utm_source=goldenfrijoles&utm_medium=referral&utm_campaign=built-by"
          >
            Built by Despacho Bonsai
          </a>
          {/* landing-launch-experiment D8 — the visitor can change their analytics answer at any time. */}
          <CookieSettingsLink />
          {/* landing-launch-experiment S4 — the Terms and the Privacy notice (lib/legal.ts). */}
          <Link className="icon-link" href="/terms">
            Terms
          </Link>
          <Link className="icon-link" href="/privacy">
            Privacy
          </Link>
          <span className="footer__agent-manifest">
            <Icon name="sparkles" /> agent-readable: <a href="/llms.txt">/llms.txt</a> ·{' '}
            <a href="/northstar-self-serve.md">/northstar-self-serve.md</a> · <a href="/install">/install</a>
          </span>
        </div>
      </div>
    </footer>
  )
}
