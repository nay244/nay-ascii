import type { JSX } from "react";
import { Az900, Data, Japan, Japanese, JapanMap, Wgu } from "./blog";
import { AzureAfter, AzureBefore, Calcie, Hyperv, Servicenow, Techconcepts } from "./projects";

// One still picture for each project and blog entry, by name.
export type FigureName = "azure" | "azure-before" | "servicenow" | "hyperv" | "calcie" | "techconcepts" | "japan" | "japan-map" | "japanese" | "wgu" | "az900" | "data";

export const FIGURES: Record<FigureName, () => JSX.Element> = {
  azure: AzureAfter, "azure-before": AzureBefore, servicenow: Servicenow, hyperv: Hyperv, calcie: Calcie, techconcepts: Techconcepts,
  japan: Japan, "japan-map": JapanMap, japanese: Japanese, wgu: Wgu, az900: Az900, data: Data,
};
