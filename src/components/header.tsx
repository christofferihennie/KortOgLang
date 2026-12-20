import { useLocation, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./ui/button";

export function Header({
  title,
  leftComponent,
}: {
  title?: string;
  leftComponent?: ReactNode;
}) {
  const location = useLocation();
  const router = useRouter();

  return (
    <header className="flex justify-between items-baseline gap-2 pt-6 pb-2">
      <div className="flex gap-1">
        {!(location.pathname == "/") && (
          <Button onClick={() => router.history.back()} variant="ghost">
            <ArrowLeft className="size-5" />
          </Button>
        )}
        <h1 className="text-base font-medium">{title ?? "Kort og Lang"}</h1>
      </div>
      <div className="self-center">{leftComponent}</div>
    </header>
  );
}
