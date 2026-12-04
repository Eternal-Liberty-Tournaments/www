import type { SocialKind } from "@/content/site";

// Simple line icons in the site's gold, drawn to match the theme rather than each brand's colors.
const paths: Record<SocialKind, React.ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  tiktok: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.2 4.4 5 4.7" />,
  discord: (
    <>
      <path d="M7.5 6.5C9 5.8 10.4 5.5 12 5.5s3 .3 4.5 1c1.6 2.4 2.5 5.1 2.5 8.3-1.3 1.1-2.8 1.9-4.3 2.4l-.9-1.5M7.5 6.5C5.9 8.9 5 11.6 5 14.8c1.3 1.1 2.8 1.9 4.3 2.4l.9-1.5" />
      <path d="M8 15.5c2.6 1.2 5.4 1.2 8 0" />
      <circle cx="9.6" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.4" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
      <path d="M3.5 6.5 12 13l8.5-6.5" />
    </>
  ),
};

export default function SocialIcon({ kind, size = 22 }: { kind: SocialKind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}
