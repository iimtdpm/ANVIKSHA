import { NavLink, Outlet, Link, ScrollRestoration } from 'react-router';
import { Wordmark } from '../brand/Wordmark';
import { CONFIG } from '../../lib/config';
import { Orbit } from 'lucide-react';

type NavItem = { to: string; label: string; built: boolean };

// `built` is false only while a page is being written; a link to a page that does not exist is never shown.
const NAV: NavItem[] = [
  { to: '/', label: 'Home', built: true },
  { to: '/studio', label: 'Faculty', built: true },
  { to: '/judges', label: 'Judge tour', built: true },
  { to: '/about', label: 'About', built: true },
];

const visible = (item: NavItem) => item.built;
const ABOUT_BUILT = NAV.find((n) => n.to === '/about')!.built;

export function AppShell() {
  return (
    <div className="shell flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only-focusable fixed left-4 top-4 z-50 rounded-md bg-ink px-4 py-2 text-parchment"
      >
        Skip to content
      </a>
      <header className="no-print border-b border-rule bg-parchment/95 backdrop-blur">
        <div className="container-content flex flex-col items-start gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-4">
          <Link to="/" className="rounded-md no-underline">
            <Orbit aria-hidden="true" size={28} />
            <Wordmark />
          </Link>
          <nav aria-label="Primary">
            <ul className="-ml-3 flex flex-wrap items-center gap-1 text-xs font-medium sm:ml-0 md:gap-2">
              {NAV.filter(visible).map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `block rounded-md px-3 py-2 no-underline transition-colors ${
                        isActive ? 'bg-ink text-parchment' : 'text-ink hover:bg-rule/60'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
      {/* New pages open at the top, Back restores the old position, and a #hash scrolls to its section. */}
      <ScrollRestoration />
    </div>
  );
}

function Footer() {
  return (
    <footer className="no-print">
      <div className="container-content foot">
        <span>{CONFIG.teamNames.join(', ')} · IIM Tiruchirappalli</span>
        {ABOUT_BUILT && (
          <>
            <Link to="/about#sources">Sources</Link>
            <Link to="/ai-transparency">AI use</Link>
            <Link to="/about#credits">Credits</Link>
          </>
        )}
      </div>
    </footer>
  );
}
