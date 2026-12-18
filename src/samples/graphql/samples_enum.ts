import { registerEnumType } from '@nestjs/graphql';

/** Processing states available for a sample. */
export enum SampleStatus {
  Quarantined = 'Quarantined',
  Scanning = 'Scanning',
  Cataloged = 'Cataloged',
  Decommissioned = 'Decommissioned',
}

/** Physical or analytical properties that can be assigned to a sample. */
export enum SampleProperty {
  Radioactive = 'Radioactive',
  Organic = 'Organic',
  Crystalline = 'Crystalline',
  Volatile = 'Volatile',
}

/** Geographic sectors where samples can be collected. */
export enum SampleSector {
  CRATER_NORTE = 'Crater Norte',
  SUBSUELO_ALPHA = 'Subsuelo Alpha',
  ZONA_ABISAL = 'Zona Abisal',
}

registerEnumType(SampleStatus, {
  name: 'SampleStatus',
  description: 'Processing state of a sample.',
  valuesMap: {
    Quarantined: { description: 'The sample is isolated pending review.' },
    Scanning: { description: 'The sample is being analyzed or scanned.' },
    Cataloged: { description: 'The sample has completed cataloging.' },
    Decommissioned: {
      description: 'The sample is no longer part of active inventory.',
    },
  },
});
registerEnumType(SampleProperty, {
  name: 'SampleProperty',
  description: 'Physical or analytical property assigned to a sample.',
  valuesMap: {
    Radioactive: { description: 'The sample exhibits radioactive activity.' },
    Organic: { description: 'The sample contains organic material.' },
    Crystalline: { description: 'The sample has a crystalline structure.' },
    Volatile: { description: 'The sample contains volatile compounds.' },
  },
});
registerEnumType(SampleSector, {
  name: 'SampleSector',
  description: 'Sector where a sample was collected.',
  valuesMap: {
    CRATER_NORTE: { description: 'Northern crater collection area.' },
    SUBSUELO_ALPHA: { description: 'Alpha underground collection area.' },
    ZONA_ABISAL: { description: 'Deep abyss collection area.' },
  },
});
