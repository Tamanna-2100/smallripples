"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";

export function Navbar() {
  const pathname = usePathname();
  const { scrollY } = useScroll();

  // Scroll animations for floating pill navbar
  const scale = useTransform(scrollY, [0, 100], [1, 0.94]);
  const opacity = useTransform(scrollY, [0, 100], [1, 0.92]);
  const y = useTransform(scrollY, [0, 100], [0, 6]);

  const links = [
    { label: "Home", href: "/" },
    { label: "Browse NGOs", href: "/browse-ngos" },
    { label: "Login / Sign Up", href: "/auth" },
    { label: "Upload Proof", href: "/upload-proof" },
  ];

  return (
    <motion.nav
      style={{ scale, opacity, y }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center px-6 py-2.5 rounded-full border-2 border-amber-900/60 bg-[#fffdf9]/95 backdrop-blur-md shadow-[3px_4px_0_0_rgba(132,88,40,0.15)] max-w-lg w-[90vw]"
    >
      {/* Decorative paper texture underlay */}
      <div className="absolute inset-0 rounded-full opacity-5 bg-[radial-gradient(#8a6a43_1px,transparent_1px)] [background-size:8px_8px] pointer-events-none" />

      <ul className="relative flex items-center gap-1 sm:gap-4 text-sm font-semibold">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`relative px-3 py-1.5 transition-colors duration-200 ${
                  isActive ? "text-amber-950 font-bold" : "text-amber-900/70 hover:text-amber-950"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-indicator"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 bg-amber-200/50 rounded-full border border-amber-800/25 -z-10"
                  />
                )}
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
