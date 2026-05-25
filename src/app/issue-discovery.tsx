"use client";

import { useMemo, useState, type CSSProperties } from "react";

type DiscoveryIssue = {
  id: string;
  title: string;
  repositoryName: string;
  amount: number;
  currency: string;
  status: string;
  url: string;
  excerpt: string;
  createdAt: string;
  updatedAt: string;
  recentAt: string;
};

type ViewMode = "recent" | "top";
type SortOrder = "desc" | "asc";

export function IssueDiscovery({ issues }: { issues: DiscoveryIssue[] }) {
  const [viewMode, setViewMode] = useState<ViewMode>("recent");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [minimumBounty, setMinimumBounty] = useState("");

  const minimumAmount = Number.parseFloat(minimumBounty);
  const hasMinimum = Number.isFinite(minimumAmount);

  const visibleIssues = useMemo(() => {
    return issues
      .filter((issue) => !hasMinimum || issue.amount >= minimumAmount)
      .sort((left, right) => {
        const direction = sortOrder === "desc" ? -1 : 1;
        if (viewMode === "top") {
          return (left.amount - right.amount) * direction;
        }

        return (
          (new Date(left.recentAt).getTime() -
            new Date(right.recentAt).getTime()) *
          direction
        );
      });
  }, [hasMinimum, issues, minimumAmount, sortOrder, viewMode]);

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <a
            href="https://pvium.com"
            target="_blank"
            rel="noreferrer"
            style={styles.poweredBy}
          >
            Powered by <strong>Pvium</strong>
          </a>
          <h1 style={styles.title}>Discover bounty issues</h1>
          <p style={styles.lede}>
            Browse open Pvium bounty issues across connected repositories.
          </p>
        </div>
        <a href="/deploy" style={styles.deployLink}>
          Deploy
        </a>
      </header>

      <section style={styles.controls} aria-label="Issue discovery controls">
        <div style={styles.segment}>
          <button
            type="button"
            onClick={() => setViewMode("recent")}
            style={{
              ...styles.segmentButton,
              ...(viewMode === "recent" ? styles.segmentButtonActive : {}),
            }}
          >
            Recent Issues
          </button>
          <button
            type="button"
            onClick={() => setViewMode("top")}
            style={{
              ...styles.segmentButton,
              ...(viewMode === "top" ? styles.segmentButtonActive : {}),
            }}
          >
            Top Issues
          </button>
        </div>

        <label style={styles.field}>
          <span style={styles.fieldLabel}>Minimum bounty</span>
          <input
            inputMode="decimal"
            placeholder="0"
            value={minimumBounty}
            onChange={(event) => setMinimumBounty(event.target.value)}
            style={styles.input}
          />
        </label>

        <label style={styles.field}>
          <span style={styles.fieldLabel}>Order</span>
          <select
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value as SortOrder)}
            style={styles.input}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>
      </section>

      <section style={styles.list} aria-label="Bounty issues">
        {visibleIssues.length ? (
          visibleIssues.map((issue) => <IssueCard key={issue.id} issue={issue} />)
        ) : (
          <div style={styles.empty}>No bounty issues match this filter.</div>
        )}
      </section>
    </main>
  );
}

function IssueCard({ issue }: { issue: DiscoveryIssue }) {
  return (
    <a
      href={issue.url}
      target="_blank"
      rel="noreferrer"
      style={styles.card}
    >
      <div style={styles.cardHeader}>
        <div>
          <p style={styles.repo}>{issue.repositoryName}</p>
          <h2 style={styles.issueTitle}>{issue.title}</h2>
        </div>
        <div style={styles.amount}>
          {formatAmount(issue.amount)} {issue.currency}
        </div>
      </div>
      {issue.excerpt ? <p style={styles.excerpt}>{issue.excerpt}</p> : null}
      <div style={styles.metaRow}>
        <span style={styles.status}>{issue.status}</span>
        <span>Created {formatDate(issue.createdAt)}</span>
        <span>Updated {formatDate(issue.updatedAt)}</span>
      </div>
    </a>
  );
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
  }).format(amount);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f6f7fb",
    color: "#101828",
    padding: "48px min(6vw, 72px)",
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "24px",
    margin: "0 auto 28px",
    maxWidth: "1120px",
  },
  poweredBy: {
    display: "inline-flex",
    color: "#475467",
    textDecoration: "none",
    fontSize: "14px",
    marginBottom: "18px",
  },
  title: {
    margin: 0,
    fontSize: "clamp(40px, 6vw, 72px)",
    lineHeight: 0.95,
    letterSpacing: 0,
  },
  lede: {
    maxWidth: "640px",
    margin: "18px 0 0",
    color: "#475467",
    fontSize: "18px",
    lineHeight: 1.6,
  },
  deployLink: {
    border: "1px solid #d0d5dd",
    background: "#ffffff",
    color: "#344054",
    borderRadius: "8px",
    padding: "10px 14px",
    textDecoration: "none",
    fontWeight: 700,
  },
  controls: {
    display: "grid",
    gridTemplateColumns: "minmax(260px, 1fr) 180px 180px",
    gap: "12px",
    maxWidth: "1120px",
    margin: "0 auto 18px",
    alignItems: "end",
  },
  segment: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    border: "1px solid #d0d5dd",
    borderRadius: "8px",
    background: "#ffffff",
    padding: "4px",
  },
  segmentButton: {
    border: 0,
    background: "transparent",
    color: "#475467",
    borderRadius: "6px",
    padding: "10px 12px",
    fontWeight: 700,
    cursor: "pointer",
  },
  segmentButtonActive: {
    background: "#101828",
    color: "#ffffff",
  },
  field: {
    display: "grid",
    gap: "6px",
  },
  fieldLabel: {
    color: "#667085",
    fontSize: "13px",
    fontWeight: 700,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #d0d5dd",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#101828",
    padding: "11px 12px",
    font: "inherit",
  },
  list: {
    display: "grid",
    gap: "12px",
    maxWidth: "1120px",
    margin: "0 auto",
  },
  card: {
    display: "grid",
    gap: "14px",
    background: "#ffffff",
    border: "1px solid #e4e7ec",
    borderRadius: "8px",
    padding: "20px",
    color: "inherit",
    textDecoration: "none",
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "18px",
  },
  repo: {
    margin: "0 0 6px",
    color: "#667085",
    fontSize: "13px",
    fontWeight: 700,
  },
  issueTitle: {
    margin: 0,
    fontSize: "22px",
    lineHeight: 1.25,
    letterSpacing: 0,
  },
  amount: {
    flexShrink: 0,
    height: "fit-content",
    background: "#ecfdf3",
    color: "#027a48",
    borderRadius: "8px",
    padding: "8px 10px",
    fontWeight: 800,
  },
  excerpt: {
    margin: 0,
    color: "#475467",
    lineHeight: 1.6,
  },
  metaRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    color: "#667085",
    fontSize: "14px",
  },
  status: {
    color: "#344054",
    fontWeight: 800,
    textTransform: "capitalize" as const,
  },
  empty: {
    background: "#ffffff",
    border: "1px solid #e4e7ec",
    borderRadius: "8px",
    padding: "28px",
    color: "#667085",
  },
} satisfies Record<string, CSSProperties>;
