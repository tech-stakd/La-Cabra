import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  scrolled: boolean;
}

const NAV_LINKS = [
  { href: '#story', label: 'Story' },
  { href: '#menu', label: 'Menu' },
  { href: '#craft', label: 'Craft' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#visit', label: 'Visit' },
];

export function Navbar({ scrolled }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#F6F3EC]/96 text-[#1A1816] border-b border-[#1A1816]/10'
          : 'bg-transparent text-[#F6F3EC]'
      }`}
    >
      {/* Strict 3-zone Top Bar Contract: Brand wordmark — 5 nav links — 1 primary action */}
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 h-16 md:h-18 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-xl md:text-2xl tracking-[0.16em] uppercase font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8D5B34]"
        >
          La Cabra
        </a>

        <nav
          className="hidden md:flex items-center gap-8 text-sm font-medium"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="editorial-link whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8D5B34]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <MagneticButton
            href="#inquire"
            className={`hidden md:inline-flex px-5 py-2.5 text-xs font-medium tracking-[0.08em] uppercase transition-colors ${
              scrolled
                ? 'bg-[#1A1816] text-[#F6F3EC] hover:bg-[#8D5B34]'
                : 'bg-[#F6F3EC] text-[#1A1816] hover:bg-[#DFD8CA]'
            }`}
          >
            Bakery Order
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#F6F3EC] text-[#1A1816] border-t border-[#1A1816]/10 px-6 py-6 flex flex-col gap-4">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="text-lg font-display tracking-wide py-2 border-b border-[#1A1816]/10"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#inquire"
            onClick={() => setMobileOpen(false)}
            className="mt-2 py-3 px-5 bg-[#1A1816] text-[#F6F3EC] text-center text-xs font-medium tracking-[0.12em] uppercase"
          >
            Bakery Order
          </a>
        </div>
      )}
    </header>
  );
}
