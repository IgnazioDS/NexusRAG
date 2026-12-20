"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  ExternalLink,
  FileText,
  Gauge,
  Github,
  Layers,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  fetchActivity,
  fetchBootstrap,
  fetchDashboard,
  fetchPublicStats,
  type ActivityItem,
  type BootstrapData,
  type DashboardData,
  type PublicStats,
} from "@/lib/api";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/dashboard/StatCard";
import { QuotaBar } from "@/components/dashboard/QuotaBar";
import { AlertBanner } from "@/components/dashboard/AlertBanner";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/ui/status-dot";
import { formatRelative, formatSampledLatency } from "@/lib/utils";
import { PROJECT } from "@/lib/project";

export default function DashboardPage() {
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      fetchBootstrap(),
      fetchDashboard(),
      fetchActivity({ limit: 8 }),
      fetchPublicStats(),
    ]).then(([bs, dash, act, st]) => {
      if (bs.status === "fulfilled") setBootstrap(bs.value);
      if (dash.status === "fulfilled") setDashboard(dash.value);
      if (act.status === "fulfilled") setActivity(act.value.items);
      if (st.status === "fulfilled") setStats(st.value);
      setLoading(false);
    });
  }, []);

  const queries24h = stats?.metrics.queries_24h ?? 0;
  const queries7d = stats?.metrics.queries_7d ?? 0;
  const indexedChunks = stats?.metrics.indexed_chunks ?? 0;

  return (
    <>
      <TopBar
        title="Overview"
        description="Live platform metrics and recent activity"
        actions={
          <Button asChild size="sm" variant="outline">
            <a href="/telemetry">
              Open telemetry
              <ExternalLink />
            </a>
          </Button>
        }
      />
      <div className="dot-grid grid-fade flex-1 overflow-y-auto">
        <div className="page-enter mx-auto max-w-6xl space-y-5 p-6">
          {/* Alerts (only render if present) */}
          {dashboard?.alerts && dashboard.alerts.length > 0 && (
            <AlertBanner alerts={dashboard.alerts} />
          )}

          {/* Pitch banner — strategic narrative above the live metrics */}
          <Card className="overflow-hidden border-brand/20 bg-gradient-to-br from-surface via-surface to-brand/5">
            <CardContent className="space-y-4 p-6">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="success">{PROJECT.stage}</Badge>
                <Badge variant="outline">{PROJECT.category}</Badge>
                <Badge variant="outline">{PROJECT.track}</Badge>
                <Badge variant="muted" className="ml-auto">
                  Tier-A telemetry
                </Badge>
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {PROJECT.summary}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                  <span className="text-foreground font-medium">Problem.</span>{" "}
                  {PROJECT.problem}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
                  <span className="text-foreground font-medium">Why now.</span>{" "}
                  {PROJECT.why_now}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button asChild size="sm" variant="default">
                  <a href="/run">
                    <Sparkles className="h-3.5 w-3.5" />
                    Try a question
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a href="/architecture">
                    <Layers className="h-3.5 w-3.5" />
                    Architecture
                  </a>
                </Button>
                <Button asChild size="sm" variant="ghost">
                  <a
                    href={PROJECT.github_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stat row — now wired to real /api/stats values */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Indexed chunks"
              value={indexedChunks}
              subtitle={
                stats
                  ? `Vector store · ${stats.system}`
                  : "Vector store"
              }
              icon={FileText}
              loading={loading}
            />
            <StatCard
              title="Queries · 24h"
              value={queries24h}
              subtitle={
                stats?.last_active_at
                  ? `Last query ${formatRelative(stats.last_active_at)}`
                  : "Trailing 24 hours"
              }
              icon={Activity}
              loading={loading}
            />
            <StatCard
              title="Queries · 7d"
              value={queries7d}
              subtitle="Trailing 7 days"
              icon={TrendingUp}
              loading={loading}
            />
            <StatCard
              title="p95 latency"
              value={stats?.metrics.p95_latency_ms ?? 0}
              display={
                stats
                  ? formatSampledLatency(stats.metrics.p95_latency_ms, queries24h)
                  : "—"
              }
              subtitle="End-to-end · 24h"
              icon={Gauge}
              loading={loading}
            />
          </div>

          {/* Status row */}
          <Card className="bg-surface">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border-subtle py-3">
              <CardTitle>Platform status</CardTitle>
              <Badge variant={stats?.status === "operational" ? "success" : "warning"}>
                <StatusDot
                  tone={stats?.status === "operational" ? "success" : "warning"}
                  pulse={stats?.status === "operational"}
                  size="sm"
                />
                {stats?.status ?? "unknown"}
              </Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 py-4 sm:grid-cols-4">
              <StatusCell
                label="Uptime · 30d"
                value={stats ? `${stats.uptime_pct_30d?.toFixed(2) ?? "—"}%` : "—"}
                hint="self-pinger / Vercel"
              />
              <StatusCell
                label="Last deploy"
                value={formatRelative(stats?.last_deployed_at)}
                hint={stats?.last_deployed_at ?? "never"}
              />
              <StatusCell
                label="p50 latency"
                value={formatSampledLatency(stats?.metrics.p50_latency_ms, stats?.metrics.queries_24h)}
                hint="end-to-end · 24h"
              />
              <StatusCell
                label="Avg retrieval"
                value={
                  stats
                    ? `${stats.metrics.avg_retrieval_size} chunks`
                    : "—"
                }
                hint="per query · 24h"
              />
            </CardContent>
          </Card>

          {/* Quota + Activity row */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <QuotaBar quota={bootstrap?.quota_snapshot} loading={loading} />
            </div>
            <div className="lg:col-span-2">
              <ActivityFeed items={activity} loading={loading} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function StatusCell({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div>
      <p className="text-2xs font-medium uppercase tracking-wider text-foreground-faint">
        {label}
      </p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
        {value}
      </p>
      {hint && (
        <p className="mt-0.5 text-2xs text-foreground-subtle truncate">{hint}</p>
      )}
    </div>
  );
}
