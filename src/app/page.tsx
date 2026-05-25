import { IssueDiscovery } from "@/app/issue-discovery";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const bounties = await prisma.bounty.findMany({
    include: {
      repository: true,
    },
    orderBy: [{ updatedAt: "desc" }],
  });

  const issues = bounties.map((bounty) => {
    const githubIssueUrl =
      bounty.issueUrl ??
      `https://github.com/${bounty.repository.owner}/${bounty.repository.repo}/issues/${bounty.issueNumber}`;
    const systemStatus = bounty.status.toLowerCase().replaceAll("_", " ");
    const issueStatus = bounty.issueState?.toLowerCase();
    const displayStatus =
      bounty.status === "OPEN" && issueStatus ? issueStatus : systemStatus;

    return {
      id: bounty.id,
      title: bounty.issueTitle ?? `Issue #${bounty.issueNumber}`,
      repositoryName: `${bounty.repository.owner}/${bounty.repository.repo}`,
      amount: Number(bounty.amount),
      currency: bounty.currency,
      status: displayStatus,
      url: githubIssueUrl,
      excerpt: bounty.issueBodyExcerpt ?? "",
      createdAt: (
        bounty.issueCreatedAt ?? bounty.createdAt
      ).toISOString(),
      updatedAt: (
        bounty.issueUpdatedAt ?? bounty.updatedAt
      ).toISOString(),
      recentAt: (
        bounty.issueUpdatedAt ?? bounty.updatedAt
      ).toISOString(),
    };
  });

  return <IssueDiscovery issues={issues} />;
}
