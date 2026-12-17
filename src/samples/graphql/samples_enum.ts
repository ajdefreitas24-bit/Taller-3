import { registerEnumType } from '@nestjs/graphql';

export enum SampleStatus {
  Quarantined = 'Quarantined',
  Scanning = 'Scanning',
  Cataloged = 'Cataloged',
  Decommissioned = 'Decommissioned',
}

export enum SampleProperty {
  Radioactive = 'Radioactive',
  Organic = 'Organic',
  Crystalline = 'Crystalline',
  Volatile = 'Volatile',
}

export enum SampleSector {
  CRATER_NORTE = 'Crater Norte',
  SUBSUELO_ALPHA = 'Subsuelo Alpha',
  ZONA_ABISAL = 'Zona Abisal',
}

registerEnumType(SampleStatus, { name: 'SampleStatus' });
registerEnumType(SampleProperty, { name: 'SampleProperty' });
registerEnumType(SampleSector, { name: 'SampleSector' });