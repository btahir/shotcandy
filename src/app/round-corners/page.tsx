import Link from "next/link";
import { ToolLanding, pageMetadata, type ToolPageData } from "@/components/site/ToolLanding";

const DESC =
  "Round the corners of any image online and download a transparent PNG. Set the radius, add a shadow if you like. Free, no sign-up, nothing uploaded.";

export const metadata = pageMetadata({
  path: "/round-corners/",
  title: "Round corners on an image, free transparent PNG · Shotcandy",
  social: "Round the corners of any image",
  description: DESC,
  image: "/og/round-corners.png",
});

const d: ToolPageData = {
  slug: "round-corners",
  crumb: "Round corners",
  description: DESC,
  ogImage: "/og/round-corners.png",
  h1: (
    <>
      Round the corners of <em>any image</em>
    </>
  ),
  lede: "Drop a photo, screenshot or logo and get it back with smooth rounded corners on a transparent background. Pick the radius, then download a PNG or WebP. It all happens in your browser.",
  style: "rounded-cutout",
  frameLabel: "rounded corners",
  target: {
    hint: "or drop a file. The editor opens with rounded corners and a transparent background",
  },
  hero: {
    src: "/showcase/corners-hero.webp",
    alt: "A landing page screenshot with rounded corners on a transparent background",
    pills: ["Transparent PNG", "Any radius", "Nothing uploaded"],
    width: 1100,
    height: 688,
  },
  stepsTitle: "How to round the corners of an image",
  steps: [
    [
      "Drop your image",
      "Paste, drop or choose a PNG, JPEG or WebP above. It opens with the Rounded Cutout style: no margin, no shadow, transparent around the corners.",
    ],
    [
      "Set the radius",
      "Under Layout, drag Corners until they look right. For a rounder shape than the slider allows, type a number up to 200.",
    ],
    [
      "Download a PNG",
      "Export as PNG or WebP to keep the corners transparent. JPEG has no transparency, so its corners come out white.",
    ],
  ],
  examplesTitle: "Small, medium and large corners",
  examples: [
    {
      src: "/showcase/corners-2.webp",
      name: "Subtle",
      note: "radius 14",
      width: 720,
      height: 450,
      alt: "A dashboard screenshot with slightly rounded corners",
    },
    {
      src: "/showcase/corners-1.webp",
      name: "Photo",
      note: "radius 60",
      width: 720,
      height: 405,
      alt: "A photo of sand dunes at sunset with rounded corners",
    },
    {
      src: "/showcase/corners-3.webp",
      name: "Bold",
      note: "radius 90",
      width: 720,
      height: 450,
      alt: "A dark code editor screenshot with large rounded corners",
    },
  ],
  uses: {
    title: "Where rounded images help",
    intro:
      "A square-cornered image can look harsh next to rounded buttons and cards. Rounding the image itself means it looks right wherever you put it, even where you can't set a border-radius.",
    items: [
      [
        "Slides and docs",
        "Keynote, Google Slides, Notion and Word don't all round an image's corners for you. A transparent PNG with the corners already cut does.",
      ],
      [
        "App and product screenshots",
        "Match the corner radius of a phone or of your own UI so screenshots sit naturally in a landing page or a README.",
      ],
      [
        "Profile pictures and logos",
        "Type a large Corners value for a pill or near-circle shape on a square image.",
      ],
      [
        "Email and newsletters",
        "Many email clients ignore CSS border-radius. Rounded corners baked into the image show up everywhere.",
      ],
      [
        "Social posts",
        "Pair rounded corners with a background colour and a size from Export for a clean card on X, LinkedIn or Instagram.",
      ],
    ],
  },
  sections: [
    {
      title: "Transparent corners, not white ones",
      body: (
        <>
          <p>
            Most quick fixes paint the corners white, which shows as a box on any coloured page.
            Here the background is set to Transparent and the margin to zero, so the PNG is just
            your image with its corners cut away. Put it on any background and the curve stays
            clean.
          </p>
          <p>
            Want a soft drop shadow or a margin after all? Pick a shadow under Layout, or raise the
            padding, and the transparent background is kept. Or choose a colour or gradient behind
            it in Background, as in the{" "}
            <Link href="/screenshot-beautifier/">screenshot beautifier</Link>.
          </p>
        </>
      ),
    },
    {
      title: "Sharp at any size",
      body: (
        <p>
          The image is drawn again at the size you export, up to 4×, with smooth anti-aliased
          corners. Nothing is uploaded: the file is read and rendered in your tab, so it works for
          private photos and screenshots from work too.
        </p>
      ),
    },
  ],
  faqTitle: "Rounded corners FAQ",
  faq: [
    [
      "How do I round the corners of an image?",
      "Drop the image above, set Corners under Layout, and export a PNG. The corners are transparent, so the image sits cleanly on any background.",
    ],
    [
      "Is the background transparent?",
      "Yes, when you export PNG or WebP. JPEG doesn't support transparency, so the corners would be filled white.",
    ],
    [
      "Is it free? Is there a watermark?",
      "It's free with no sign-up. A small shotcandy.app credit is added in the corner by default; switch it off in the Export panel and your images carry no mark.",
    ],
    [
      "Can I round the corners of several images at once?",
      "Yes. Drop a batch into the editor and the same corners apply to every image, then download them as a ZIP.",
    ],
    [
      "Are my images uploaded?",
      "No. Everything runs in your browser, and the image never leaves your device.",
    ],
  ],
  related: [
    { label: "Add a border to an image", href: "/add-border-to-image/" },
    { label: "Screenshot beautifier", href: "/screenshot-beautifier/" },
    { label: "Batch screenshot editor", href: "/batch-screenshot-editor/" },
    { label: "All tools", href: "/tools/" },
  ],
  cta: "Drop an image and round its corners in a few seconds.",
};

export default function Page() {
  return <ToolLanding d={d} />;
}
