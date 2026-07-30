import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auditChecks } from "@/lib/data";

export default function AuditPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Integration Health</h1>
        <p className="text-sm text-muted-foreground">
          A self-audit of the security and cost controls around this app's LLM integration, each backed by a
          real line of code in this repo.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Checks</CardTitle>
          <CardDescription>{auditChecks.length} checks — click a reference to see exactly where it's enforced.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {auditChecks.map((check) => (
            <div key={check.id} data-testid="audit-check" className="flex items-center justify-between gap-4 py-3">
              <div className="flex flex-col gap-1">
                <span className="text-sm">{check.label}</span>
                <code data-testid="audit-ref" className="text-xs text-muted-foreground">
                  {check.ref}
                </code>
              </div>
              <Badge variant={check.status === "pass" ? "success" : "warning"}>
                {check.status === "pass" ? "Pass" : check.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
