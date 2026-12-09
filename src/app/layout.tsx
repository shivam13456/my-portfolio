import type { Metadata, Viewport } from "next";
import { person, profiles } from "@/lib/content";
import "./globals.css";

const description =
  "Shivam Tiwari is a software development engineer. He builds assessment platforms, learning systems, payments, and real-time games with Next.js, Node.js, and Socket.io.";

export const metadata: Metadata = {
  title: {
    default: "Shivam Tiwari — Software Development Engineer",
    template: "%s — Shivam Tiwari",
  },
  description,
  authors: [{ name: person.name }],
  openGraph: {
    title: "Shivam Tiwari — Software Development Engineer",
    description,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Shivam Tiwari — Software Development Engineer",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.role,
  email: `mailto:${person.email}`,
  telephone: person.phone,
  worksFor: {
    "@type": "Organization",
    name: person.company,
  },
  sameAs: profiles.map((profile) => profile.href),
  knowsAbout: ["Next.js", "React", "Node.js", "Socket.io", "MongoDB", "AWS", "Razorpay"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased motion">
      <body>
        <a className="skip" href="#home">
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <noscript>
          <style>{`.particle-fallback{opacity:1!important}[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
