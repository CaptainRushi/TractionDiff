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
    <div className="space-y-6">
      {GROUPS.map((group) => {
        const rows = features.filter((feature) => feature.category === group.key);
        if (rows.length === 0) return null;
        return (
          <section key={group.key} className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              {group.label} <span className="font-mono">{rows.length}</span>
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {rows.map((feature) => (
                <Card key={feature.id}>
                  <CardHeader className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{feature.feature_name}</CardTitle>
                      <Badge variant="secondary" className="shrink-0 font-mono">
                        {feature.confidence}%
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground dark:text-muted-foreground">
                      {feature.buyer_outcome}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-xs text-muted-foreground">{feature.technical_description}</p>
                    <p className="break-all font-mono text-xs text-muted-foreground">
                      source: {feature.source_ref}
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
