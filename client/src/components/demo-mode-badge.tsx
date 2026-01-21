import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/lib/store";
import { TestTube2 } from "lucide-react";

export function DemoModeBadge() {
  const { demoMode, setDemoMode } = useAppStore();
  
  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={demoMode}
        onCheckedChange={setDemoMode}
        data-testid="switch-demo-mode"
      />
      {demoMode && (
        <Badge variant="secondary" className="gap-1" data-testid="badge-demo-mode">
          <TestTube2 className="h-3 w-3" />
          Demo Mode
        </Badge>
      )}
    </div>
  );
}
