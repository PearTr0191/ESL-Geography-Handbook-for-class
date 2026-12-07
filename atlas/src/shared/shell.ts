/**
 * Shared shell: class header and school footer.
 * One source of markup for all four routes. The header renders synchronously
 * from the route's entry module, before any motion or feature code initialises.
 */

import { asset, route } from "./urls.js";

export type RouteName = "home" | "handbook" | "challenge" | "privacy";

const NAV: Array<{ key: RouteName; label: string; path: string }> = [
  { key: "home", label: "Home", path: "" },
  { key: "handbook", label: "Handbook", path: "handbook/" },
  { key: "challenge", label: "Challenge yourself", path: "challenge/" },
];

const CLASS_LOGO = asset("brand/a9k56-logo.png");
const CREST = asset("brand/ptcnn-crest.png");

const GITHUB_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.5 2.87 8.32 6.84 9.67.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.4 9.4 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.79-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.26C22 6.58 17.52 2 12 2z"/></svg>`;

const FACEBOOK_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.9h-2.33V22c4.78-.79 8.44-4.94 8.44-9.94z"/></svg>`;

const SOCIAL: Array<{ key: string; label: string; handle: string; href: string; icon: string }> = [
  {
    key: "github",
    label: "GitHub",
    handle: "@PearTr0191",
    href: "https://github.com/PearTr0191",
    icon: GITHUB_ICON,
  },
  {
    key: "facebook",
    label: "Facebook",
    handle: "peartr",
    href: "https://facebook.com/peartr",
    icon: FACEBOOK_ICON,
  },
];

const LICENSE_URL = "https://opensource.org/license/mit";

/**
 * The title shared by header and footer: <Geography> over a small label.
 * The brackets are entities because this string is parsed as HTML.
 */
function titleMarkup(series: string): string {
  return `<span class="lockup__subject"><span class="lockup__bracket" aria-hidden="true">&lt;</span>Geography<span class="lockup__bracket" aria-hidden="true">&gt;</span></span>
        <span class="lockup__series">${series}</span>`;
}

function headerMarkup(active: RouteName): string {
  const links = NAV.map(
    (item) =>
      `<a href="${route(item.path)}" data-nav="${item.key}"${
        item.key === active ? ' aria-current="page"' : ""
      }>${item.label}</a>`,
  ).join("");

  return `<header class="site-header">
  <div class="shell site-header__row">
    <a class="brand" href="${route("")}" data-nav="home">
      <img class="brand__crest" src="${CREST}" alt="" width="34" height="34" />
      <img class="brand__mark" src="${CLASS_LOGO}" alt="A9K56" width="60" height="46" />
      <span class="brand__text lockup">
        ${titleMarkup("ESL · Handbook")}
      </span>
    </a>
    <nav class="site-nav" aria-label="Primary">${links}</nav>
  </div>
</header>`;
}

function footerMarkup(active: RouteName): string {
  const artworkCredit = active === "home"
    ? "Province boundaries derived from the GeoVN dataset. Satellite imagery: NASA Blue Marble Next Generation, via NASA GIBS."
    : "Terrain tiles by Mapzen. SRTM and GMTED2010 elevation courtesy of the U.S. Geological Survey. ETOPO1 by NOAA.";

  const pageLinks = NAV.map(
    (item) =>
      `<li><a href="${route(item.path)}" data-nav="${item.key}"${
        item.key === active ? ' aria-current="page"' : ""
      }>${item.label}</a></li>`,
  ).join("");

  const cards = SOCIAL.map(
    (item) => `<li>
      <a class="site-card" href="${item.href}" target="_blank" rel="noopener noreferrer" aria-label="${item.label} — ${item.handle}">
        <span class="site-card__icon">${item.icon}</span>
        <span class="site-card__text">
          <strong>${item.label}</strong>
          <span>${item.handle}</span>
        </span>
      </a>
    </li>`,
  ).join("");

  return `<footer class="site-footer on-ink">
  <div class="shell site-footer__inner">
    <div class="site-footer__grid">
      <div class="site-footer__identity">
        <div class="site-footer__marks">
          <img class="site-footer__crest" src="${CREST}" alt="Foreign Language Specialized School crest" width="72" height="72" loading="lazy" decoding="async" />
          <img class="site-footer__mark" src="${CLASS_LOGO}" alt="A9K56" width="60" height="46" loading="lazy" decoding="async" />
        </div>
        <div class="site-footer__credit">
          <strong class="lockup">
        ${titleMarkup("ESL · Vocabulary Handbook")}
          </strong>
          <p>Grade 12's Geography Vocabulary Handbook, made by virtue of FLSS's English as a Second Language program. Class artwork by A9K56.</p>
          <p>${artworkCredit}</p>
        </div>
      </div>

      <nav class="site-footer__col" aria-label="Atlas pages">
        <h2 class="site-footer__heading">Atlas</h2>
        <ul class="site-footer__list">${pageLinks}</ul>
      </nav>

      <div class="site-footer__col">
        <h2 class="site-footer__heading">Contact</h2>
        <ul class="site-footer__cards">${cards}</ul>
      </div>

      <nav class="site-footer__col" aria-label="Legal">
        <h2 class="site-footer__heading">Legal</h2>
        <ul class="site-footer__list">
          <li><a href="${route("privacy/")}" data-nav="privacy"${active === "privacy" ? ' aria-current="page"' : ""}>Privacy</a></li>
          <li><a href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer">MIT license</a></li>
        </ul>
      </nav>
    </div>

    <div class="site-footer__base">
      <p>© 2026 Pear Tran · <a href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer">MIT license</a></p>
      <p class="site-footer__note">A9K56 · Foreign Language Specialized School, VNU</p>
    </div>
  </div>
</footer>`;
}

/**
 * Inject the shared shell into the placeholders a route document provides.
 * Safe to call once per page.
 */
export function mountShell(active: RouteName): void {
  const header = document.querySelector<HTMLElement>("[data-shell='header']");
  if (header) header.innerHTML = headerMarkup(active);

  const footer = document.querySelector<HTMLElement>("[data-shell='footer']");
  if (footer) footer.innerHTML = footerMarkup(active);

  const headerEl = document.querySelector<HTMLElement>(".site-header");
  if (headerEl) {
    const sync = () => headerEl.classList.toggle("is-scrolled", window.scrollY > 8);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
  }
}