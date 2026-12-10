import { CatalogFilters, catalogHref } from "@/lib/adoption/catalog-query";
import { SEX_LABEL, SIZE_LABEL, lifeStageLabel } from "@/lib/adoption/labels";
import { Species } from "@/lib/api/models/adoption/species";

export interface FilterChip {
  key: string;
  label: string;
  href: string;
}

export function speciesHref(filters: CatalogFilters, species: Species | undefined): string {
  const next: CatalogFilters = { ...filters, species };
  if (species !== Species.DOG) delete next.size;
  if (!species) delete next.species;
  return catalogHref({ filters: next, page: 1 });
}

function without(filters: CatalogFilters, ...keys: (keyof CatalogFilters)[]): string {
  const next = { ...filters };
  for (const key of keys) delete next[key];
  return catalogHref({ filters: next, page: 1 });
}

export function activeFilterChips(
  filters: CatalogFilters,
  names: { province: string | null; locality: string | null },
): FilterChip[] {
  const chips: FilterChip[] = [];
  if (filters.size) {
    chips.push({ key: "size", label: SIZE_LABEL[filters.size], href: without(filters, "size") });
  }
  if (filters.sex) {
    chips.push({ key: "sex", label: SEX_LABEL[filters.sex], href: without(filters, "sex") });
  }
  if (filters.lifeStage) {
    chips.push({
      key: "lifeStage",
      label: lifeStageLabel(filters.lifeStage, filters.species),
      href: without(filters, "lifeStage"),
    });
  }
  if (filters.provinceId) {
    chips.push({
      key: "province",
      label: names.province ?? "Provincia",
      href: without(filters, "provinceId", "localityId"),
    });
  }
  if (filters.localityId) {
    chips.push({ key: "locality", label: names.locality ?? "Localidad", href: without(filters, "localityId") });
  }
  return chips;
}
