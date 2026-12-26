"use client";

import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  href?: string | null;
  showText?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 32, text: "text-lg" },
  md: { box: 40, text: "text-xl" },
  lg: { box: 56, text: "text-3xl" },
};

export default function Logo({
  size = "md",
  href = "/",
  showText = true,
  className = "",
}: LogoProps) {
  const s = SIZE_MAP[size];

  const content = (
    <span className={`flex items-center gap-2 ${className}`}>
      <Image
        src="/logo.webp"
        alt="Tchop Auto"
        width={s.box}
        height={s.box}
        priority
        className="shrink-0 object-contain group-hover:scale-105 transition-transform"
        style={{ width: s.box, height: s.box }}
      />
      {showText && (
        <span
          className={`font-black tracking-tight uppercase italic text-current ${s.text}`}
        >
          Tchop{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600">
            Auto
          </span>
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md p-1 inline-flex"
        aria-label="Tchop Auto — Accueil"
      >
        {content}
      </Link>
    );
  }

  return <span className="group inline-flex">{content}</span>;
}
