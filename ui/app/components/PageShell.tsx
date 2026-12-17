import React, { Suspense } from "react";
import { useLocation } from "react-router-dom";
import { Flex } from "@dynatrace/strato-components/layouts";
import { Heading, Text } from "@dynatrace/strato-components/typography";
import { ProgressCircle } from "@dynatrace/strato-components/content";
import { BackToHub } from "./BackToHub";
import { SyncFooter } from "./SyncFooter";

/** Shared page frame: [back-to-hub bar] + page content + sync footer. */
export const PageShell = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const isHub = useLocation().pathname === "/";
  return (
    <Flex flexDirection="column" gap={8} style={{ height: "100%", minHeight: 0 }}>
      <Flex alignItems="center" gap={16} style={{ flex: "none", minHeight: 32 }}>
        {isHub ? <Text>Data Onboarding Explorer</Text> : <BackToHub />}
        {!isHub && <Heading level={5}>{title}</Heading>}
      </Flex>
      <Suspense fallback={<Flex justifyContent="center" padding={32}><ProgressCircle /></Flex>}>
        {children}
      </Suspense>
      <div style={{ flex: "none" }}>
        <SyncFooter />
      </div>
    </Flex>
  );
};
