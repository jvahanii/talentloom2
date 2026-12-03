import { createFileRoute } from "@tanstack/react-router";
import { useRememberedTab } from "@/hooks/useRememberedTab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SalariesTable } from "@/components/compensation/SalariesTable";
import { BonusSchemes } from "@/components/compensation/BonusSchemes";
import { useAccess } from "@/lib/access";

/**
 * Compensation: salaries and their changes (one's own, the people one manages,
 * or everyone's for an Admin), and the bonus schemes.
 */
export const Route = createFileRoute("/_authenticated/compensation")({
  head: () => ({ meta: [{ title: "Compensation — Talentloom" }] }),
  component: CompensationPage,
});

const COMPENSATION_TABS = ["salaries", "bonuses"] as const;

function CompensationPage() {
  const [tab, chooseTab] = useRememberedTab("compensation", COMPENSATION_TABS, "salaries");
  // Bonus schemes are the organisation's: Admins set them up, others look.
  const { isAdmin } = useAccess();
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Compensation</h1>
        <p className="text-sm text-muted-foreground">
          Salaries and how they have changed, and the organisation's bonus schemes. Admins see
          everyone's salary; others their own and those of the people they manage.
        </p>
      </div>
      <Tabs value={tab} onValueChange={chooseTab}>
        <TabsList>
          <TabsTrigger value="salaries">Salaries</TabsTrigger>
          <TabsTrigger value="bonuses">Bonus schemes</TabsTrigger>
        </TabsList>
        <TabsContent value="salaries">
          <SalariesTable />
        </TabsContent>
        <TabsContent value="bonuses">
          <fieldset disabled={!isAdmin} className="min-w-0">
            <BonusSchemes />
          </fieldset>
        </TabsContent>
      </Tabs>
    </div>
  );
}
