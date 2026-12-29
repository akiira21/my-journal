import Image from "next/image";
import { imageHosts } from "@/config/image-hosts.mjs";
import type { Item } from "@/lib/interests";

const isOptimisable = (url: string) => {
  if (!URL.canParse(url)) return false;
  const { protocol, hostname } = new URL(url);
  return (
    protocol === "https:" &&
    imageHosts.some((host) => (host.startsWith("**.") ? hostname.endsWith(host.slice(2)) : hostname === host))
  );
};

export default function CoverGrid({ items }: { items: Item[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 min-[420px]:grid-cols-3 sm:grid-cols-4">
      {items.map(({ id, title, cover, score, hours }) => (
        <li key={id} className="min-w-0">
          <div className="relative aspect-[2/3] overflow-hidden rounded-lg border bg-muted">
            {cover && /^(https?:\/\/|\/)/.test(cover) && (
              <Image
                src={cover}
                alt=""
                fill
                sizes="(max-width: 640px) 45vw, 160px"
                unoptimized={!isOptimisable(cover)}
                className="object-cover"
              />
            )}
          </div>
          <p className="mt-2 line-clamp-2 break-words text-sm leading-snug" title={title}>
            {title}
          </p>
          <p className="meta-text mt-1">
            {[score != null && `Score ${score}/10`, hours != null && `${hours} h`].filter(Boolean).join(" / ")}
          </p>
        </li>
      ))}
    </ul>
  );
}
