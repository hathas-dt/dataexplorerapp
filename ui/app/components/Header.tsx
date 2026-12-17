import React from "react";
import { Link } from "react-router-dom";
import { AppHeader } from "@dynatrace/strato-components/layouts";
import { EXPLORERS, HUB } from "../legacy/pages";

export const Header = () => (
  <AppHeader>
    <AppHeader.Navigation>
      <AppHeader.Logo as={Link} to="/" appName="Data Onboarding Explorer" appIcon="./assets/Dynatrace_Logo.svg" />
      <AppHeader.NavigationItem as={Link} to={HUB.path}>Hub</AppHeader.NavigationItem>
      {EXPLORERS.map((p) => (
        <AppHeader.NavigationItem key={p.slug} as={Link} to={p.path}>{p.title}</AppHeader.NavigationItem>
      ))}
    </AppHeader.Navigation>
  </AppHeader>
);
