import { DetectedProperty as DetectedPropertyEnum } from "./domain/enums/detected-property.enum";
import { SampleStatus as SampleStatusEnum } from "./domain/enums/sample-status.enum";
import { Sector as SectorEnum } from "./domain/enums/sector.enum";

/** Supported operational states for a cataloged sample. */
export const SAMPLE_STATUSES = [
  SampleStatusEnum.Quarantined,
  SampleStatusEnum.Scanning,
  SampleStatusEnum.Cataloged,
  SampleStatusEnum.Decommissioned,
] as const;

/** Properties detectable by the planetary analysis instruments. */
export const DETECTED_PROPERTIES = [
  DetectedPropertyEnum.Radioactive,
  DetectedPropertyEnum.Organic,
  DetectedPropertyEnum.Crystalline,
  DetectedPropertyEnum.Volatile,
] as const;

/** Exploration sectors currently covered by the catalog. */
export const EXPLORATION_SECTORS = [
  SectorEnum.NorthernCrater,
  SectorEnum.AlphaSubsurface,
  SectorEnum.AbyssalZone,
] as const;

export type SampleStatus = (typeof SAMPLE_STATUSES)[number];
export type DetectedProperty = (typeof DETECTED_PROPERTIES)[number];
export type ExplorationSector = (typeof EXPLORATION_SECTORS)[number];

/** Input shared by the REST and GraphQL creation adapters. */
export interface CreateSampleInput {
  title: string;
  description: string;
  status: SampleStatus;
  properties: DetectedProperty[];
  collectedAt: Date | string;
  sector: ExplorationSector;
}

export type UpdateSampleInput = Partial<CreateSampleInput>;

/** Normalized sample record returned by the shared service. */
export interface SampleRecord {
  id: string;
  title: string;
  description: string;
  status: SampleStatus;
  properties: DetectedProperty[];
  collectedAt: Date;
  sector: ExplorationSector;
  createdAt: Date;
  updatedAt: Date;
}
