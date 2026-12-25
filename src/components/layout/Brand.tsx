import { siteConfig } from "@/client/config";

export function Brand({ name }: { name: string }) {
  const { logo } = siteConfig;
  if (logo.src) return <img className="brand-logo" src={logo.src} alt={name} width={logo.width} height={logo.height} />;
  return (
    <>
      <span className="brand-mark" aria-hidden="true">{logo.initials}</span>
      <span className="brand-name">{siteConfig.shortName}<small>{logo.subtitle}</small></span>
    </>
  );
}
