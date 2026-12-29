import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function BackLink({ href = "/", text = "Home" }) {
  return (
    <div>
      <Link href={href} className="link-back group">
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
        {text}
      </Link>
    </div>
  );
}
