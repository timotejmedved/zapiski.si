import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2 font-bold tracking-tight text-slate-900"
    >
      <Image
        src="/logo.png"
        alt=""
        width={36}
        height={36}
        loading="eager"
        className="h-9 w-9 shrink-0 object-contain transition-transform duration-150 group-hover:scale-105"
      />
      <span className="text-lg">
        Zapiski<span className="text-blue-700">.si</span>
      </span>
    </Link>
  );
}
