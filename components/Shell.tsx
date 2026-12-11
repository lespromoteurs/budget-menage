import Link from "next/link";
import { signOut } from "@/app/login/actions";

const LINKS = [
  { href: "/", label: "Épargne" },
  { href: "/budget", label: "Budget" },
  { href: "/a-classer", label: "À classer" },
  { href: "/transactions", label: "Transactions" },
];

export function Shell({ active, children }: { active: string; children: React.ReactNode }) {
  return (
    <>
      <header className="top">
        <nav>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={l.href === active ? "on" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>
        <form action={signOut}>
          <button className="link">Déconnexion</button>
        </form>
      </header>
      <main>{children}</main>
    </>
  );
}
