import React, { lazy, type ComponentType } from "react";
import { LegacyPage, type LegacyModule } from "./LegacyPage";

export interface PageDef {
  slug: string;
  path: string;
  title: string;
  group: string;
  description: string;
  Component: ComponentType;
}

const make = (loader: () => Promise<unknown>) =>
  lazy(async () => {
    const m = (await loader()) as LegacyModule;
    return { default: () => <LegacyPage module={m} /> };
  });

/** Single source of truth for routes, header navigation and the hub. */
export const HUB: PageDef = {
  slug: "hub",
  path: "/",
  title: "Dynatrace Logs Explorer Hub",
  group: "Hub",
  description: "Entry point to every data onboarding explorer.",
  Component: make(() => import("./generated/hub")),
};

export const EXPLORERS: PageDef[] = [
  { slug: "aws", path: "/aws", title: "AWS", group: "Cloud providers",
    description: "CloudWatch → Firehose → Dynatrace, plus EKS, ECS and Lambda.",
    Component: make(() => import("./generated/aws")) },
  { slug: "gcp", path: "/gcp", title: "Google Cloud", group: "Cloud providers",
    description: "Log Router → Pub/Sub → GCP monitor, plus GKE and OTLP.",
    Component: make(() => import("./generated/gcp")) },
  { slug: "azure", path: "/azure", title: "Microsoft Azure", group: "Cloud providers",
    description: "Diagnostic settings → Event Hubs → forwarder, plus AKS.",
    Component: make(() => import("./generated/azure")) },
  { slug: "kubernetes", path: "/kubernetes", title: "Kubernetes", group: "Containers",
    description: "Five collection paths from container stdout/stderr to Grail.",
    Component: make(() => import("./generated/kubernetes")) },
  { slug: "bindplane", path: "/bindplane", title: "Bindplane", group: "Pipelines",
    description: "Collect once, then filter, mask, enrich and route.",
    Component: make(() => import("./generated/bindplane")) },
  { slug: "openpipeline", path: "/openpipeline", title: "OpenPipeline", group: "Processing",
    description: "How every record is routed, processed and stored in Grail.",
    Component: make(() => import("./generated/openpipeline")) },
  { slug: "entity-model", path: "/entity-model", title: "Entity Model", group: "Reference",
    description: "How Smartscape on Grail connects entities and signals.",
    Component: make(() => import("./generated/entity-model")) },
];
