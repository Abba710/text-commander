import { Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Stats {
  commands: number;
  insertions: number;
  minutesSaved: number;
}

interface TrialExpiredCardProps {
  stats: Stats;
  loading: boolean;
  onActivate: () => void;
}

export function TrialExpiredCard({
  stats,
  loading,
  onActivate,
}: TrialExpiredCardProps) {
  const items = [
    { label: "Commands", value: stats.commands },
    { label: "Insertions", value: stats.insertions },
    { label: "Min saved", value: stats.minutesSaved },
  ];

  return (
    <Card className="max-w-sm gap-4 rounded-2xl border border-border p-4 shadow-lg">
      <CardHeader className="flex-row items-center gap-3 p-0 text-left">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background shadow-sm">
          <Clock className="h-4 w-4" />
        </div>
        <div>
          <CardTitle className="text-base font-semibold leading-none tracking-tight">
            Trial ended
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Upgrade to keep your commands
          </p>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-3 gap-2 p-0">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border bg-muted/50 px-2 py-1.5 text-center"
          >
            <div className="text-sm font-semibold">{item.value}</div>
            <div className="text-[10px] text-muted-foreground">
              {item.label}
            </div>
          </div>
        ))}
      </CardContent>

      <CardFooter className="flex-col gap-2 p-0">
        <Button
          className="h-9 w-full gap-2"
          onClick={onActivate}
          disabled={loading}
        >
          {loading && <Loader2 className="size-4 animate-spin" />}
          Upgrade
        </Button>
      </CardFooter>
    </Card>
  );
}
