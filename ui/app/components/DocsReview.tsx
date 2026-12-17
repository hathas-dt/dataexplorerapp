import React from "react";
import { Button } from "@dynatrace/strato-components/buttons";
import { Flex, Surface } from "@dynatrace/strato-components/layouts";
import { Heading, Paragraph, Text, ExternalLink } from "@dynatrace/strato-components/typography";
import { useDocSync } from "../docsync/DocSyncContext";
import { DOC_URLS } from "../legacy/generated/docUrls";

const fmt = (d: Date | string) => new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const MODE: Record<string, string> = {
  baseline: "Content baseline (converted from the original explorers)",
  live: "Live check of docs.dynatrace.com",
  manual: "Manual review",
};

/** Weekly documentation review: live check via app function, manual fallback. */
export const DocsReview = () => {
  const { state, running, error, nextDue, isDue, runLiveCheck, markReviewed } = useDocSync();
  return (
    <Surface elevation="raised" padding={16}>
      <Flex flexDirection="column" gap={8}>
        <Heading level={4}>Documentation review</Heading>
        <Paragraph>
          Tracks {DOC_URLS.length} docs.dynatrace.com pages linked from the explorers. A review is due every 7 days;
          the live check runs automatically when the app is opened after that.
        </Paragraph>
        <Text>Last synced: {fmt(state.lastSynced)} · {MODE[state.mode]}</Text>
        <Text>
          Next review {isDue ? "is due now" : `due ${fmt(nextDue)}`}
          {state.changed.length > 0 && ` · ${state.changed.length} page(s) changed since the previous check`}
          {state.failed.length > 0 && ` · ${state.failed.length} page(s) unreachable`}
        </Text>
        {state.changed.slice(0, 8).map((u) => (
          <ExternalLink key={u} href={u}>{u.replace("https://docs.dynatrace.com", "")}</ExternalLink>
        ))}
        {error && <Text>{error}</Text>}
        <Flex gap={8}>
          <Button variant="accent" color="primary" size="condensed" onClick={() => void runLiveCheck()} disabled={running}>
            {running ? "Checking…" : "Check docs now"}
          </Button>
          <Button size="condensed" onClick={markReviewed}>Mark as manually reviewed</Button>
        </Flex>
      </Flex>
    </Surface>
  );
};
