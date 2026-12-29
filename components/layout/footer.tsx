import { Fragment } from "react";
import { siteConfig } from "@/config/site";
import Logo from "./logo";

export default function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 py-12">
        <Logo width={32} height={32} />
        <p className="max-w-md text-center text-sm italic text-muted-foreground">
          {siteConfig.footer.tagline}
        </p>
        <div className="flex items-center gap-6">
          {siteConfig.social.map(({ label, href }, index) => (
            <Fragment key={href}>
              {index > 0 && <span className="text-border">•</span>}
              <a href={href} className="link-muted" target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            </Fragment>
          ))}
        </div>
        <p className="w-full border-t pt-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {siteConfig.footer.note}
        </p>
      </div>
    </footer>
  );
}
