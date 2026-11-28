import type { Metadata, Viewport } from "next";
import {
  Archivo,
  Geist_Mono,
  Instrument_Serif,
  Inter,
} from "next/font/google";
import {
  RulerScrollbar,
  SmoothScroll,
} from "@/components/editorial";
import { Toaster } from "@/components/ui";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f1ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "Litho — Template-Driven Markdown-to-LaTeX Publishing",
    template: "%s · Litho",
  },
  description:
    "Write plain 3-tier Markdown. Publish LaTeX-grade PDFs with declarative templates and lossless ISO 16684-1 XMP source recovery.",
  icons: {
    icon: "/litho-icon.svg",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('litho-theme');var dark=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${instrumentSerif.variable} ${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <SmoothScroll>
          {children}
          <RulerScrollbar />
          <Toaster offsetTop={64} offsetRight={72} zIndex={9999} />
        </SmoothScroll>
      </body>
    </html>
  );
}
