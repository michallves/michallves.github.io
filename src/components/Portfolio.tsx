"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { SocialLinks } from "@/components/SocialLinks";
import { Sections } from "@/components/Sections";
import { useContributions } from "@/lib/contributions";
import { dictionary, type Locale } from "@/lib/dictionary";

const STORAGE_KEY = "portfolio-locale";

function shouldReduceMotion() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || connection?.saveData,
  );
}

export function Portfolio() {
  const [locale, setLocale] = useState<Locale>("pt");
  const [mode, setMode] = useState<"pending" | "live" | "static">("pending");
  const rootRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const text = dictionary[locale];
  const contributions = useContributions();
  const numberFormat = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US");
  const facts = text.facts.map((fact, index) =>
    index === 1 && contributions
      ? {
          value: numberFormat.format(contributions.total),
          label: `${text.contributions.allTime} ${contributions.years[0].year}`,
        }
      : fact,
  );

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const preferred = saved ?? (navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en");
    const reduced = shouldReduceMotion();
    setLocale(preferred === "en" ? "en" : "pt");
    setMode(reduced ? "static" : "live");
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
    document.title =
      locale === "pt" ? "Michael Alves | Tech Lead, Full Stack e IA" : "Michael Alves | Tech Lead, Full Stack and AI";
    ScrollTrigger.refresh();
  }, [locale]);

  const toggleLocale = () => {
    const next: Locale = locale === "pt" ? "en" : "pt";
    setLocale(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  };

  useEffect(() => {
    if (mode !== "live" || !heroRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    lenisRef.current = lenis;
    const onTick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.from(element, {
          autoAlpha: 0,
          y: 22,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 90%", once: true },
        });
      });
      gsap.from(".chart-bar", {
        scaleX: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".chart", start: "top 85%", once: true },
      });
    }, rootRef);

    return () => {
      gsap.ticker.remove(onTick);
      context.revert();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [mode]);

  // Revela o texto do início ao carregar
  useEffect(() => {
    if (mode !== "live") return;
    const context = gsap.context(() => {
      gsap.from(".hero-reveal", {
        autoAlpha: 0,
        y: 16,
        duration: 0.9,
        delay: 0.2,
        stagger: 0.11,
        ease: "power2.out",
      });
    }, heroRef);
    return () => context.revert();
  }, [mode]);

  return (
    <>
      <a className="skip-link" href="#dossie">
        {text.skip}
      </a>

      <header className="topbar">
        <span className="concept">{text.concept}</span>
        <nav className="topbar-nav" aria-label={text.concept}>
          {text.nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <button type="button" className="locale" onClick={toggleLocale} aria-label={text.switchTo}>
          <span aria-current={locale === "pt" ? "true" : undefined}>PT</span>
          <span aria-hidden="true">/</span>
          <span aria-current={locale === "en" ? "true" : undefined}>EN</span>
        </button>
      </header>

      <main ref={rootRef}>
        <noscript>
          <style>{".hero--pending .hero-copy,.hero--pending .hero-facts{opacity:1}"}</style>
        </noscript>

        <section ref={heroRef} className={`hero hero--${mode}`} aria-labelledby="hero-title">
          <div className="hero-stage">
            <div className="hero-portrait">
              <img src="/michael.webp" width={1200} height={1202} alt={text.portraitAlt} fetchPriority="high" />
            </div>

            <div className="hero-copy">
              <div className="hero-intro">
                <p className="hero-role hero-reveal">{text.role}</p>
                <h1 id="hero-title" className="hero-name hero-reveal">
                  Michael
                  <br />
                  <span className="mark azul">Alves</span>
                </h1>
                <p className="hero-tagline hero-reveal">{text.tagline}</p>
                <div className="hero-actions hero-reveal">
                  <a className="hero-cta" href="#campanhas">
                    {text.cta}
                  </a>
                  <SocialLinks />
                </div>
              </div>
            </div>

            <ul className="hero-facts">
              {facts.map((fact) => (
                <li key={fact.value}>
                  <strong>{fact.value}</strong>
                  <span>{fact.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Sections text={text} locale={locale} contributions={contributions} />
      </main>
    </>
  );
}
