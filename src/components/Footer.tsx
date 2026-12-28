import { ExternalLink } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';

export function Footer() {
  return (
    <footer className="bg-[#191714] text-[#F6F3EC] px-5 md:px-10 pt-16 pb-12">
      <div className="max-w-[1320px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#F6F3EC]/12">
          <div className="md:col-span-5">
            <p className="font-display text-3xl tracking-[0.16em] uppercase font-normal">
              La Cabra
            </p>
            <p className="mt-3 text-sm text-[#C7BEB0] max-w-sm leading-relaxed">
              Modern specialty coffee roaster &amp; Danish bakery founded in Aarhus in 2012. First New York home on Second Avenue in East Village.
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="text-xs tracking-[0.16em] uppercase text-[#9E9587] mb-3">
              Explore
            </p>
            <ul className="space-y-2 text-[#DFD8CA]">
              <li>
                <a href="#story" className="editorial-link">Story</a>
              </li>
              <li>
                <a href="#menu" className="editorial-link">Menu</a>
              </li>
              <li>
                <a href="#craft" className="editorial-link">Craft</a>
              </li>
              <li>
                <a href="#gallery" className="editorial-link">Gallery</a>
              </li>
              <li>
                <a href="#space" className="editorial-link">Spatial Study</a>
              </li>
              <li>
                <a href="#visit" className="editorial-link">Visit</a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-xs tracking-[0.16em] uppercase text-[#9E9587] mb-3">
              East Village
            </p>
            <p className="text-[#DFD8CA]">{CAFE_INFO.addressLine1}</p>
            <p className="text-[#DFD8CA]">{CAFE_INFO.addressLine2}</p>
            <div className="pt-2 space-y-1 text-xs text-[#C7BEB0] tabular-nums font-mono">
              <p>Mon–Fri: 7:00 AM – 6:00 PM</p>
              <p>Sat–Sun: 8:00 AM – 6:00 PM</p>
            </div>
            <p className="pt-2 text-xs text-[#C7BEB0]">
              <a href={`mailto:${CAFE_INFO.bakeryEmail}`} className="underline hover:text-[#F6F3EC]">
                {CAFE_INFO.bakeryEmail}
              </a>
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="text-xs tracking-[0.16em] uppercase text-[#9E9587] mb-3">
              Links
            </p>
            <ul className="space-y-2.5 text-[#DFD8CA]">
              <li>
                <a
                  href={CAFE_INFO.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link gap-1"
                >
                  <span>Directions</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={CAFE_INFO.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link gap-1"
                >
                  <span>us.lacabra.com</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={CAFE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link gap-1"
                >
                  <span>@lacabracoffee</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9E9587]">
          <p>
            La Cabra — East Village · 152 2nd Avenue, New York, NY 10003
          </p>
          <p>Walk-in café &amp; bakery · No table reservations</p>
        </div>
      </div>
    </footer>
  );
}
