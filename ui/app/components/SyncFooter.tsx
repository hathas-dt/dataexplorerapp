import React, { useState } from "react";
import { Button } from "@dynatrace/strato-components/buttons";
import { Flex } from "@dynatrace/strato-components/layouts";
import { Text } from "@dynatrace/strato-components/typography";
import { useDocSync } from "../docsync/DocSyncContext";
import { DocsReview } from "./DocsReview";

/** "Last synced" footer shown at the bottom of every page. */
export const SyncFooter = () => {
  const { state, isDue } = useDocSync();
  const [open, setOpen] = useState(false);
  return (
    <Flex flexDirection="column" gap={8} paddingTop={8} as="footer">
      {open && <DocsReview />}
      <Flex justifyContent="space-between" alignItems="center" gap={8} flexWrap="wrap">
        <Text>
          Last synced: {new Date(state.lastSynced).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
          {isDue ? " · review due" : ""}
        </Text>
        <Button size="condensed" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Hide documentation review" : "Documentation review"}
        </Button>
      </Flex>
    </Flex>
  );
};
