import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { KanbanSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/app-client";
import { useSession } from "@/lib/auth";
import { OrgProvider } from "@/lib/org";
import { NavLinks, NavUser } from "@/components/AppShell";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

/**
 * The app's side menu as a drawer from the left, for a signed-in person on the
 * public pages that offer it (the aptitude tests). MarketingShell loads it
 * only when the menu is first opened.
 */
export default function AppMenuDrawer({
  open,
  onOpenChange,
  onClosed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus goes back to on closing (the menu has no Radix trigger). */
  onClosed: () => void;
}) {
  const { user } = useSession();
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user!.id as string)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const close = () => onOpenChange(false);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onClosed();
        }}
        className="flex w-64 flex-col overflow-y-auto bg-card p-4 sm:max-w-64"
      >
        <SheetTitle className="sr-only">Talentloom menu</SheetTitle>
        <Link to="/pipeline" onClick={close} className="mb-6 flex items-center gap-2 px-2">
          <KanbanSquare className="h-5 w-5 text-primary" />
          <span className="text-lg font-bold tracking-tight">Talentloom</span>
        </Link>
        <OrgProvider>
          <NavLinks onNavigate={close} />
        </OrgProvider>
        <NavUser user={user} fullName={profile?.full_name} />
      </SheetContent>
    </Sheet>
  );
}
