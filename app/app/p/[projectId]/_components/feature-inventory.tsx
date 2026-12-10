import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Database } from '@/lib/supabase/types';
import { Box, CircleDashed, Diamond } from 'lucide-react';
import { SourceChip } from '@/components/shared/source-chip';

type Feature = Database['public']['Tables']['project_features']['Row'];

const GROUPS = [
  { key: 'differentiator', label: 'Differentiators', icon: Diamond },
  { key: 'missing_gap', label: 'Missing gaps', icon: CircleDashed },
  { key: 'table_stakes', label: 'Table stakes', icon: Box },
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
                      <CardTitle className="flex items-start gap-2 text-base"><group.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{feature.feature_name}</CardTitle>
                      <Badge variant="secondary" className={`shrink-0 font-mono text-[10px] tabular-nums ${feature.confidence < 60 ? 'bg-warning-tint text-warning-text' : ''}`}>
                        {feature.confidence < 60 ? 'Low confidence' : `${feature.confidence}%`}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground dark:text-muted-foreground">
                      {feature.buyer_outcome}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <details className="mb-4 text-xs text-muted-foreground"><summary className="py-1">Technical detail</summary><p className="pt-2 leading-relaxed">{feature.technical_description}</p></details>
                    <SourceChip source={feature.source_ref} />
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
