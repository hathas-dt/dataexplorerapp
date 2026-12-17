import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@dynatrace/strato-components/buttons";
import { ChevronLeftIcon } from "@dynatrace/strato-icons";

/** The one and only way back to the hub. Rendered by PageShell on every explorer page. */
export const BackToHub = () => (
  <Button as={Link} to="/" variant="default" color="primary" size="condensed" aria-label="Back to the Data Onboarding Explorer hub">
    <Button.Prefix>
      <ChevronLeftIcon />
    </Button.Prefix>
    Back to hub
  </Button>
);
