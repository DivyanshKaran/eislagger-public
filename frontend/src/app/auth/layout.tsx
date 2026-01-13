import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://eislagger.com";

export const metadata: Metadata = {
  title: {
    default: "Authentication",
    template: "%s | EisLager Pro",
  },
  description: "Sign in or create an account to access EisLager Pro",
  robots: {
    index: false,
    follow: true,
  },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div data-route="auth">{children}</div>;
}
