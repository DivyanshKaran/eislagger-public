import type { Metadata } from "next";
import { CollectionPageSchema } from "@/components/seo";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://eislagger.com";

export const metadata: Metadata = {
  title: "Browse Ice Cream Flavors",
  description:
    "Browse and discover artisan ice cream flavors from top creameries. Find your favorite flavors, compare prices, and order from stores near you.",
  alternates: {
    canonical: "/patron/browse",
  },
  openGraph: {
    title: "Browse Ice Cream Flavors | EisLager Pro",
    description: "Browse and discover artisan ice cream flavors from top creameries",
    url: `${siteUrl}/patron/browse`,
    type: "website",
  },
  keywords: [
    "ice cream flavors",
    "ice cream browse",
    "artisan ice cream",
    "ice cream shop",
    "ice cream flavors near me",
  ],
};

export default function BrowseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CollectionPageSchema
        url={`${siteUrl}/patron/browse`}
        name="Browse Ice Cream Flavors"
        description="Browse and discover artisan ice cream flavors from top creameries"
      />
      {children}
    </>
  );
}

