/**
 * Estados posibles durante el análisis y catalogación de una muestra.
 */
export enum SampleStatus {
  /** La muestra está aislada por precaución. */
  Quarantined = 'Quarantined',
  /** La muestra está siendo analizada. */
  Scanning = 'Scanning',
  /** La muestra fue analizada y catalogada. */
  Cataloged = 'Cataloged',
  /** La muestra quedó fuera de servicio. */
  Decommissioned = 'Decommissioned',
}
