"use client";
import { useEffect } from "react";

// Marks the header link of the section currently in view.
export function NavSpy() {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('header nav a[href^="#"]'));
    const secs = links.map((a) => document.querySelector<HTMLElement>(a.hash)).filter(Boolean) as HTMLElement[];
    if (!secs.length) return;
    const set = (id: string | null) => links.forEach((a) => (a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) set(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    secs.forEach((s) => io.observe(s));
    const top = () => { if (window.scrollY < (secs[0].offsetTop - window.innerHeight)) set(null); };
    window.addEventListener("scroll", top, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", top); };
  }, []);
  return null;
}
