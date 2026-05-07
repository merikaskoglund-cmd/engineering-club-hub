import Link from "next/link";

const navItems = [
  { label: "Feed", href: "/" },
  { label: "Organizations", href: "/organizations" },
  { label: "Internships", href: "/internships" },
  { label: "Scholarships", href: "/scholarships" },
  { label: "Classes", href: "/classes" },
];

export function SiteNav() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
          Engineering Hub
        </Link>
        <ul className="hidden gap-6 text-sm font-medium text-slate-600 md:flex">
          {navItems.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className="transition-colors hover:text-slate-900">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
