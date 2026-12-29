import { siteConfig } from "@/config/site";
import SakuraBanner from "./sakura-banner";

export default function Banner() {
  const { enabled, height, image, speed } = siteConfig.banner;
  if (!enabled) return null;

  return (
    <div
      className="relative w-full overflow-hidden bg-gradient-to-b from-pink-100 to-sky-100 dark:brightness-75"
      style={{ height }}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        <SakuraBanner speed={speed} />
      )}
    </div>
  );
}
