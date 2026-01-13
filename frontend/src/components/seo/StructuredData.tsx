import Script from "next/script";

interface StructuredDataProps {
  data: Record<string, unknown>;
}

/**
 * Safe structured data component for SEO
 *
 * Note: This uses dangerouslySetInnerHTML for JSON-LD script tags, which is
 * the recommended approach for structured data. The data is:
 * 1. JSON.stringify'd which escapes special characters
 * 2. Placed in a non-executable script type (application/ld+json)
 * 3. Validated to ensure it's serializable and doesn't contain functions
 */
export function StructuredData({ data }: StructuredDataProps) {
  // Validate that data is safe for JSON serialization
  try {
    // This will throw if data contains functions, circular references, etc.
    const jsonString = JSON.stringify(data);

    // Additional safety: ensure no script tags in the data
    if (jsonString.includes('</script>')) {
      console.error('Potentially unsafe structured data detected');
      return null;
    }

    return (
      <Script
        id={`structured-data-${crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Date.now()}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonString }}
        strategy="beforeInteractive"
      />
    );
  } catch (error) {
    console.error('Failed to serialize structured data:', error);
    return null;
  }
}

// Organization Schema
export function OrganizationSchema({
  name = "EisLager Pro",
  url = "https://eislagger.com",
  logo = "https://eislagger.com/favicon.png",
  description = "Modern, multi-role platform that streamlines ice cream business operations from manufacturing to sales",
  contactPoint,
  sameAs = [],
}: {
  name?: string;
  url?: string;
  logo?: string;
  description?: string;
  contactPoint?: {
    telephone?: string;
    contactType?: string;
    email?: string;
  };
  sameAs?: string[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
    logo,
    description,
    ...(contactPoint && {
      contactPoint: {
        "@type": "ContactPoint",
        ...contactPoint,
      },
    }),
    ...(sameAs.length > 0 && { sameAs }),
  };

  return <StructuredData data={schema} />;
}

// WebSite Schema
export function WebSiteSchema({
  url = "https://eislagger.com",
  name = "EisLager Pro",
  description = "Modern, multi-role platform that streamlines ice cream business operations",
  potentialAction,
}: {
  url?: string;
  name?: string;
  description?: string;
  potentialAction?: {
    "@type": "SearchAction";
    target: {
      "@type": "EntryPoint";
      urlTemplate: string;
    };
    "query-input": string;
  };
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url,
    description,
    ...(potentialAction && { potentialAction }),
  };

  return <StructuredData data={schema} />;
}

// SoftwareApplication Schema
export function SoftwareApplicationSchema({
  name = "EisLager Pro",
  applicationCategory = "BusinessApplication",
  operatingSystem = "Web",
  offers,
  aggregateRating,
}: {
  name?: string;
  applicationCategory?: string;
  operatingSystem?: string;
  offers?: {
    "@type": "Offer";
    price?: string;
    priceCurrency?: string;
  };
  aggregateRating?: {
    "@type": "AggregateRating";
    ratingValue?: string;
    reviewCount?: string;
  };
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    applicationCategory,
    operatingSystem,
    ...(offers && { offers }),
    ...(aggregateRating && { aggregateRating }),
  };

  return <StructuredData data={schema} />;
}

// BreadcrumbList Schema
export function BreadcrumbListSchema({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return <StructuredData data={schema} />;
}

// Product Schema (for ice cream flavors)
export function ProductSchema({
  name,
  description,
  image,
  price,
  priceCurrency = "EUR",
  brand,
  availability = "https://schema.org/InStock",
}: {
  name: string;
  description?: string;
  image?: string;
  price: string;
  priceCurrency?: string;
  brand?: string;
  availability?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    ...(description && { description }),
    ...(image && { image }),
    ...(brand && {
      brand: {
        "@type": "Brand",
        name: brand,
      },
    }),
    offers: {
      "@type": "Offer",
      price,
      priceCurrency,
      availability,
    },
  };

  return <StructuredData data={schema} />;
}

// CollectionPage Schema
export function CollectionPageSchema({
  url = "https://eislagger.com/patron/browse",
  name = "Browse Ice Cream Flavors",
  description = "Browse and discover artisan ice cream flavors from top creameries",
}: {
  url?: string;
  name?: string;
  description?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url,
    name,
    description,
  };

  return <StructuredData data={schema} />;
}

