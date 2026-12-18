/* Tabs that are links to pages, looking just like the Tabs of components/ui/tabs:
 * for a part of the app whose tabs are pages of their own (Candidates). */
import { Link, type LinkProps } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { TABS_LIST_CLASS, TABS_TRIGGER_CLASS } from "@/components/ui/tabs";

export type LinkTab = {
  value: string;
  label: React.ReactNode;
  link: Pick<LinkProps, "to" | "search">;
};

export function LinkTabs({
  tabs,
  current,
  label,
  className,
}: {
  tabs: LinkTab[];
  current: string;
  /** What the tabs are, for screen readers. */
  label: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn(TABS_LIST_CLASS, "flex-wrap", className)}>
      {tabs.map((t) => {
        const active = t.value === current;
        return (
          <Link
            key={t.value}
            {...t.link}
            data-state={active ? "active" : "inactive"}
            aria-current={active ? "page" : undefined}
            className={TABS_TRIGGER_CLASS}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
