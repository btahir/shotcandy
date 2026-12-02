import Link from "next/link";
import { ToolLanding, pageMetadata, type ToolPageData } from "@/components/site/ToolLanding";

const DESC =
  "Add a white, black or coloured border to any photo or screenshot, and fit it to Instagram's square or 4:5 size without cropping. Free and private.";

export const metadata = pageMetadata({
  path: "/add-border-to-image/",
  title: "Add a border to an image, white or any colour · Shotcandy",
  social: "Add a border to any image",
  description: DESC,
  image: "/og/add-border-to-image.png",
});

const d: ToolPageData = {
  slug: "add-border-to-image",
  crumb: "Add a border to an image",
  description: DESC,
  ogImage: "/og/add-border-to-image.png",
  h1: (
    <>
      Add a <em>border</em> to any image
    </>
  ),
  lede: "Drop a photo or screenshot and get it back with a clean white border, like a print. Change the colour and thickness, or fit it to a square or 4:5 post without cropping. Free, and it runs in your browser.",
  style: "white-border",
  frameLabel: "white border",
  target: {
    hint: "or drop a file. The editor opens with a white border ready",
  },
  hero: {
    src: "/showcase/border-hero.webp",
    alt: "A photo of sand dunes at sunset with an even white border around it",
    pills: ["White border", "Any colour", "No cropping"],
    width: 1100,
    height: 731,
  },
  stepsTitle: "How to add a border to an image",
  steps: [
    [
      "Drop your image",
      "Paste, drop or choose a photo or screenshot above. It opens with the White Border style: an even white margin, square corners, no shadow.",
    ],
    [
      "Set the colour and thickness",
      "Under Background, pick Solid and any colour: black, a brand colour or one taken from the photo. Under Layout, drag Padding to make the border thinner or thicker.",
    ],
    [
      "Pick a size and export",
      "Leave the size on Auto for an even border all round, or choose Instagram square or portrait in Export. Download PNG, JPEG or WebP.",
    ],
  ],
  examplesTitle: "White, black and coloured borders",
  examples: [
    {
      src: "/showcase/border-1.webp",
      name: "White",
      note: "even border",
      width: 720,
      height: 513,
      alt: "A dashboard screenshot with a white border",
    },
    {
      src: "/showcase/border-2.webp",
      name: "Black",
      note: "thin border",
      width: 720,
      height: 506,
      alt: "A landing page screenshot with a thin black border",
    },
    {
      src: "/showcase/border-3.webp",
      name: "Instagram 4:5",
      note: "no cropping",
      width: 720,
      height: 871,
      alt: "A wide photo of sand dunes placed on a pink 4:5 canvas, so the whole photo fits without cropping",
    },
  ],
  uses: {
    title: "Why add a border",
    intro:
      "A border separates an image from what's around it and gives it room to breathe, the way a mount does for a print.",
    items: [
      [
        "Instagram without cropping",
        "Instagram crops wide photos to fit a square or 4:5 post. Put the photo on a 4:5 canvas with a white or coloured border and the whole picture shows.",
      ],
      [
        "Screenshots in docs",
        "A white or light grey border stops a white screenshot from melting into a white page.",
      ],
      [
        "A gallery look",
        "A thick white border with square corners looks like a printed photo or a museum mount.",
      ],
      [
        "Brand colours",
        "Use your brand colour as the border so every image you post looks like part of the same set.",
      ],
      [
        "Thumbnails and covers",
        "A dark border makes a light image stand out on a light feed, and the other way round.",
      ],
    ],
  },
  sections: [
    {
      title: "Even borders, or a fixed size with no cropping",
      body: (
        <>
          <p>
            With the size on Auto, the canvas grows around your image by the same amount on every
            side, so the border is even. Choose a fixed size instead (Instagram square, Instagram
            portrait 4:5, a story, or your own width and height) and the whole image is fitted
            inside with the border colour filling the rest. Nothing is cut off.
          </p>
          <p>
            Want rounded corners, a shadow or a gradient instead of a flat colour? Every control in
            the editor still works. See <Link href="/round-corners/">round corners</Link> or the{" "}
            <Link href="/screenshot-beautifier/">screenshot beautifier</Link> for more looks.
          </p>
        </>
      ),
    },
    {
      title: "Private and full quality",
      body: (
        <p>
          The image is read and drawn in your browser at its own resolution (small images are scaled
          up so they stay usable), and never uploaded. Export PNG for screenshots and text, JPEG for
          photos you&apos;ll post, or WebP for the web.
        </p>
      ),
    },
  ],
  faqTitle: "Image border FAQ",
  faq: [
    [
      "How do I add a white border to a photo?",
      "Drop the photo above. It opens with a white border already applied; drag Padding to change its thickness, then export.",
    ],
    [
      "Can I make the border black or another colour?",
      "Yes. Under Background, choose Solid and pick any colour, or a gradient or image if you prefer.",
    ],
    [
      "How do I post a wide photo on Instagram without cropping?",
      "Choose Instagram square or Instagram portrait (4:5) in Export. The photo is fitted inside and the border colour fills the rest, so nothing is cropped.",
    ],
    [
      "Is it free? Is there a watermark?",
      "It's free with no sign-up. A small shotcandy.app credit is added in the corner by default; switch it off in the Export panel and your images carry no mark.",
    ],
    [
      "Can I add the same border to many images?",
      "Yes. Drop a batch and the border applies to every image, then download them all as a ZIP.",
    ],
  ],
  related: [
    { label: "Round corners", href: "/round-corners/" },
    { label: "Screenshot beautifier", href: "/screenshot-beautifier/" },
    { label: "Open Graph image maker", href: "/og-image-maker/" },
    { label: "All tools", href: "/tools/" },
  ],
  cta: "Drop an image and give it a clean border.",
};

export default function Page() {
  return <ToolLanding d={d} />;
}
