import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Database } from '@/lib/supabase/types';

type Feature = Database['public']['Tables']['project_features']['Row'];

const GROUPS = [
  { key: 'differentiator', label: 'Differentiators' },
  { key: 'table_stakes', label: 'Table stakes' },
  { key: 'missing_gap', label: 'Missing gaps' },
] as const;

export function FeatureInventory({ features }: { features: Feature[] }) {
  if (features.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No features stored</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {GROUPS.map((group) => {
        const rows = features.filter((feature) => feature.category === group.key);
        if (rows.length === 0) return null;
        return (
          <section key={group.key} className="space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <span>{group.label}</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] tabular-nums text-foreground">
                {rows.length}
              </span>
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {rows.map((feature) => (
                <Card key={feature.id} className="justify-between bg-background">
                  <CardHeader className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{feature.feature_name}</CardTitle>
                      <Badge variant="secondary" className="shrink-0 font-mono tabular-nums">
                        {feature.confidence}%
                      </Badge>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.buyer_outcome}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3 border-t border-border pt-4">
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {feature.technical_description}
                    </p>
                    <p className="break-all rounded-full bg-secondary px-3 py-1 font-mono text-xs text-foreground">
                      {feature.source_ref}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
