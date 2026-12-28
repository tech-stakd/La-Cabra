import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StorySection } from './components/StorySection';
import { MenuSection } from './components/MenuSection';
import { ExperienceSection } from './components/ExperienceSection';
import { GallerySection } from './components/GallerySection';
import { InteriorSection } from './components/InteriorSection';
import { LocationSection } from './components/LocationSection';
import { InquirySection } from './components/InquirySection';
import { Footer } from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const scrollProgressRef = useRef(0);
  const gyroTiltRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    const syncScrollState = (y: number) => {
      setScrolled(y > 60);
      const heroHeight = window.innerHeight || 900;
      scrollProgressRef.current = Math.min(1, Math.max(0, y / heroHeight));
    };

    const onNativeScroll = () => syncScrollState(window.scrollY);
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        anchors: true,
      });

      lenis.on('scroll', (e: { scroll: number }) => {
        ScrollTrigger.update();
        syncScrollState(e.scroll);
      });

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    } else {
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    // GSAP ScrollTrigger editorial reveal and parallax choreography
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.parallax-media img').forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.08, yPercent: -3 },
          {
            scale: 1.02,
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });
    });

    return () => {
      window.removeEventListener('scroll', onNativeScroll);
      ctx.revert();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
    };
  }, []);

  const handleEnableGyro = async (): Promise<boolean> => {
    try {
      const devOrient = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (devOrient && typeof devOrient.requestPermission === 'function') {
        const res = await devOrient.requestPermission();
        if (res !== 'granted') return false;
      }
      const onOrientation = (ev: DeviceOrientationEvent) => {
        const gamma = ev.gamma ?? 0;
        const beta = ev.beta ?? 0;
        gyroTiltRef.current.x = Math.max(-0.4, Math.min(0.4, gamma / 65));
        gyroTiltRef.current.y = Math.max(-0.4, Math.min(0.4, (beta - 45) / 65));
      };
      window.addEventListener('deviceorientation', onOrientation, { passive: true });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#1A1816] selection:bg-[#8D5B34] selection:text-[#F6F3EC]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Preloader />
      <CustomCursor />
      <Navbar scrolled={scrolled} />

      <main>
        <HeroSection
          scrollProgressRef={scrollProgressRef}
          gyroTiltRef={gyroTiltRef}
          onEnableGyro={handleEnableGyro}
        />
        <StorySection />
        <MenuSection />
        <ExperienceSection />
        <GallerySection />
        <InteriorSection />
        <LocationSection />
        <InquirySection />
      </main>

      <Footer />
    </div>
  );
}
