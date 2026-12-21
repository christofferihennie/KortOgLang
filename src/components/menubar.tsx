import { Link } from "@tanstack/react-router";
import { Home, Plus, Settings } from "lucide-react";

const routes = [
  {
    route: "/",
    icon: Home,
    label: "Hjem",
  },
  {
    route: "/games/new",
    icon: Plus,
    label: "Nytt Spill",
  },
  {
    route: "/settings",
    icon: Settings,
    label: "Innstillinger",
  },
];

export function Menubar() {
  return (
    <nav
      aria-label="Hovedmeny"
      className="sticky bottom-0 z-40 flex h-32 w-full shrink-0 justify-evenly rounded-t-4xl bg-accent py-2 pb-12"
    >
      {routes.map((r) => (
        <Link
          key={r.route}
          to={r.route}
          activeOptions={{ exact: r.route === "/" }}
          className="flex h-auto flex-col justify-center gap-1 rounded-2xl px-4 align-baseline transition-colors"
          activeProps={{
            className: "text-foreground",
          }}
          inactiveProps={{
            className:
              "text-muted-foreground hover:bg-background/50 hover:text-foreground",
          }}
        >
          <r.icon className="mx-auto size-5" />
          {r.label}
        </Link>
      ))}
    </nav>
  );
}
