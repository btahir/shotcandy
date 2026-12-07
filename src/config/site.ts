/** Site-wide constants. */

/**
 * Inkout, our Chrome extension that hides private info on a page before you
 * share your screen. It is the lead outside link: anyone about to share a
 * screenshot is its user, on any desktop OS.
 */
export const INKOUT_URL =
  "https://chromewebstore.google.com/detail/inkout/gpfigaeaccefnlcjeinncpiegbegghkg";
/**
 * Reelbird, our free screen recorder for macOS. It takes the recording that
 * Shotcandy then styles. Mac only, so it is second to Inkout and every link
 * to it carries the `mac-only` class, which hides it on other systems.
 */
export const REELBIRD_URL = "https://reelbird.app/";
/**
 * Shorts Generator, our AI video maker. It takes the video-export toast button
 * for visitors who are not on a Mac, where the Reelbird button cannot show.
 */
export const SHORTS_GENERATOR_URL = "https://www.shortsgenerator.com/";
/** ShipTiffin, our hosting product, sponsors the project. */
export const SPONSOR_URL = "https://shiptiffin.com/";
export const GITHUB_URL = "https://github.com/btahir/shotcandy";
/** Canonical origin for metadata, sitemap and robots (update when the domain is known). */
export const SITE_URL = "https://shotcandy.app";
export const SITE_NAME = "Shotcandy";
export const APP_VERSION = "0.2.0";
/** The one-line definition, used word for word on the site, README and listings. */
export const SITE_DEFINITION =
  "Shotcandy is a free, open-source screenshot beautifier that runs in your browser. Nothing is uploaded, and there's no account.";
export const SITE_DESCRIPTION =
  "Turn any screenshot or screen recording into a beautiful, share-ready image or video in seconds. Free, open source, and it runs entirely in your browser.";
export const CREATOR = { name: "Bilal Tahir", url: "https://github.com/btahir" } as const;
export const CHANGELOG_URL = `${GITHUB_URL}/blob/main/CHANGELOG.md`;

export interface SitePage {
  href: string;
  /** Name in menus, footers and breadcrumbs. */
  label: string;
  /** One line for the tools hub, llms.txt and the homepage links. */
  blurb: string;
  /** Last real change to the page's content (sitemap lastmod), YYYY-MM-DD. */
  updated: string;
}

/** Tool landing pages: the Tools menu, footer, /tools/ hub, sitemap and llms.txt. */
export const TOOL_PAGES: readonly SitePage[] = [
  {
    href: "/screenshot-beautifier/",
    label: "Screenshot beautifier",
    blurb: "Backgrounds, shadows, frames and exact social sizes for any screenshot.",
    updated: "2026-09-30",
  },
  {
    href: "/batch-screenshot-editor/",
    label: "Batch screenshot editor",
    blurb: "Style up to 100 screenshots at once and export them as a ZIP.",
    updated: "2026-09-30",
  },
  {
    href: "/screenshot-mockup/",
    label: "Multi-screen mockup",
    blurb: "Put 2 to 6 screenshots in one image, in six layouts.",
    updated: "2026-09-30",
  },
  {
    href: "/app-store-screenshots/",
    label: "App Store screenshots",
    blurb: "A 3 to 10 slide set at Apple's exact sizes, with headlines.",
    updated: "2026-09-30",
  },
  {
    href: "/code-screenshot/",
    label: "Code to image",
    blurb: "Turn code into a highlighted image in a window, as PNG, MP4 or GIF.",
    updated: "2026-12-02",
  },
  {
    href: "/og-image-maker/",
    label: "Open Graph image maker",
    blurb: "1200 × 630 link previews, plus X, LinkedIn and Facebook sizes.",
    updated: "2026-09-30",
  },
  {
    href: "/macos-window-frame/",
    label: "macOS window frame",
    blurb: "A light or dark macOS-style window around any screenshot.",
    updated: "2026-09-30",
  },
  {
    href: "/redact-screenshot/",
    label: "Redact a screenshot",
    blurb: "Blur, pixelate or cover private details with a solid box before you share.",
    updated: "2026-09-30",
  },
  {
    href: "/round-corners/",
    label: "Round corners",
    blurb: "Round the corners of any image and download a transparent PNG.",
    updated: "2026-12-02",
  },
  {
    href: "/add-border-to-image/",
    label: "Add a border to an image",
    blurb: "A white, black or coloured border, with Instagram sizes that don't crop.",
    updated: "2026-12-02",
  },
];

/** Honest comparisons: the footer's Compare column, the sitemap and llms.txt. */
export const COMPARE_PAGES: readonly SitePage[] = [
  {
    href: "/alternatives/",
    label: "All alternatives",
    blurb: "Shotcandy next to Shots.so, Screely, Pika, Xnapper, CleanShot X and more.",
    updated: "2026-09-30",
  },
  {
    href: "/alternatives/shots-so/",
    label: "Shots.so alternative",
    blurb: "A free, open-source alternative to Shots.so.",
    updated: "2026-09-30",
  },
  {
    href: "/alternatives/screely/",
    label: "Screely alternative",
    blurb: "A free alternative to Screely for window mockups.",
    updated: "2026-09-30",
  },
];

/** Every indexable page with its last change (support is noindex, so it's not here). */
export const INDEXED_PAGES: readonly Pick<SitePage, "href" | "updated">[] = [
  { href: "/", updated: "2026-09-30" },
  { href: "/tools/", updated: "2026-09-30" },
  ...TOOL_PAGES,
  ...COMPARE_PAGES,
  { href: "/about/", updated: "2026-09-30" },
];
