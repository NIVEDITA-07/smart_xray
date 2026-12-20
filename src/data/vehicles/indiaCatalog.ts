import type { ArchetypeId } from './archetypes';
import rawCatalog from './indiaCatalog.json';

export interface CatalogEntry {
  id: string;
  name: string;
  brand: string;
  archetype: ArchetypeId;
  yearRange: string;
}

export const INDIA_CATALOG = rawCatalog as CatalogEntry[];
