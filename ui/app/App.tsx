import { PageLayout } from "@dynatrace/strato-components/layouts";
import React from "react";
import { Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { PageShell } from "./components/PageShell";
import { DocSyncProvider } from "./docsync/DocSyncContext";
import { EXPLORERS, HUB } from "./legacy/pages";

export const App = () => (
  <DocSyncProvider>
    <PageLayout>
      <PageLayout.Header>
        <Header />
      </PageLayout.Header>
      <PageLayout.Content>
        <Routes>
          {[HUB, ...EXPLORERS].map(({ path, title, Component }) => (
            <Route
              key={path}
              path={path}
              element={
                <PageShell title={title}>
                  <Component />
                </PageShell>
              }
            />
          ))}
        </Routes>
      </PageLayout.Content>
    </PageLayout>
  </DocSyncProvider>
);
