"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "cn";

interface FooterLink {
  name: string;
  href: string;
  external?: boolean;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

interface Footer2Props {
  description?: string;
  sections?: FooterSection[];
  copyright?: string;
  legalLinks?: FooterLink[];
  className?: string;
}

type AuthUser = {
  id: number;
};

const publicSections: FooterSection[] = [
  {
    title: "Platform",
    links: [
      { name: "Medicine", href: "/medicine" },
      { name: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "Home", href: "/" },
      { name: "About", href: "/about" },
    ],
  },
];

const accountLinks: FooterLink[] = [
  { name: "Profile", href: "/profile" },
  { name: "Orders", href: "/orders" },
  { name: "Cart", href: "/cart" },
  { name: "Wishlist", href: "/wishlist" },
];

const communicationLinks: FooterLink[] = [
  { name: "Email", href: "mailto:anushreecho@gmail.com" },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/anushree-r-choudhary/",
    external: true,
  },
  { name: "X", href: "https://x.com/radhadasi", external: true },
];

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export function Footer2({
  description = "Medicine catalogue and pharmacy information.",
  sections = publicSections,
  copyright = "© 2026 Harish and Co. All rights reserved.",
  legalLinks = [],
  className,
}: Footer2Props) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const checkSession = () => {
      fetch(`${apiBaseUrl}/api/auth/me`, {
      credentials: "include",
      signal: controller.signal,
      })
        .then((response) => {
          if (!response.ok) return null;
          return response.json() as Promise<AuthUser>;
        })
        .then((user) => setIsLoggedIn(Boolean(user?.id)))
        .catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === "AbortError")) {
            setIsLoggedIn(false);
          }
        });
    };

    checkSession();
    window.addEventListener("harish-auth-change", checkSession);

    return () => {
      controller.abort();
      window.removeEventListener("harish-auth-change", checkSession);
    };
  }, []);

  const renderLink = (link: FooterLink) =>
    link.external ? (
      <a
        href={link.href}
        target="_blank"
        rel="noreferrer"
        className="hover:text-primary"
      >
        {link.name}
      </a>
    ) : (
      <Link href={link.href} className="hover:text-primary">
        {link.name}
      </Link>
    );

  return (
    <section className={cn("border-t bg-muted/20 py-12", className)}>
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <footer>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[2fr_repeat(4,1fr)]">
            <div>
              <Link href="/" className="text-lg font-semibold">
                Harish and Co.
              </Link>
              <p className="mt-3 max-w-sm text-sm text-muted-foreground">
                {description}
              </p>
            </div>

            {sections.map((section) => (
              <div key={section.title}>
                <h3 className="mb-4 text-sm font-semibold">{section.title}</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  {section.links.map((link) => (
                    <li key={`${link.name}-${link.href}`}>{renderLink(link)}</li>
                  ))}
                </ul>
              </div>
            ))}

            {isLoggedIn && (
              <div>
                <h3 className="mb-4 text-sm font-semibold">My account</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  {accountLinks.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-primary">
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="mb-4 text-sm font-semibold">Communication</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {communicationLinks.map((link) => (
                  <li key={link.name}>{renderLink(link)}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-4 border-t pt-6 text-xs text-muted-foreground md:flex-row md:items-center">
            <p>{copyright}</p>
            {legalLinks.length > 0 && (
              <ul className="flex gap-4">
                {legalLinks.map((link) => (
                  <li key={`${link.name}-${link.href}`}>{renderLink(link)}</li>
                ))}
              </ul>
            )}
          </div>
        </footer>
      </div>
    </section>
  );
}
