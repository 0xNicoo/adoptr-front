import { describe, expect, it } from "vitest";
import { LifeStage } from "@/lib/api/models/adoption/life-stage";
import { PetSex } from "@/lib/api/models/adoption/pet-sex";
import { PetSize } from "@/lib/api/models/adoption/pet-size";
import { Species } from "@/lib/api/models/adoption/species";
import { activeFilterChips, speciesHref } from "./catalog-chips";

const noNames = { province: null, locality: null };

describe("speciesHref", () => {
  it("cambia la especie, conserva los demás filtros y vuelve a la primera página", () => {
    expect(speciesHref({ sex: PetSex.FEMALE, provinceId: 10 }, Species.CAT)).toBe(
      "/adoptions?species=cat&sex=female&province=10",
    );
  });

  it("quita el tamaño si la especie deja de ser perro", () => {
    expect(speciesHref({ species: Species.DOG, size: PetSize.SMALL }, Species.CAT)).toBe("/adoptions?species=cat");
    expect(speciesHref({ species: Species.DOG, size: PetSize.SMALL }, undefined)).toBe("/adoptions");
  });

  it("conserva el tamaño si sigue siendo perro", () => {
    expect(speciesHref({ species: Species.DOG, size: PetSize.LARGE }, Species.DOG)).toBe(
      "/adoptions?species=dog&size=large",
    );
  });
});

describe("activeFilterChips", () => {
  it("sin filtros no hay chips; la especie no cuenta como chip", () => {
    expect(activeFilterChips({}, noNames)).toEqual([]);
    expect(activeFilterChips({ species: Species.DOG }, noNames)).toEqual([]);
  });

  it("arma un chip por filtro, con el link que lo quita", () => {
    const chips = activeFilterChips(
      { species: Species.DOG, size: PetSize.SMALL, sex: PetSex.FEMALE, lifeStage: LifeStage.PUPPY },
      noNames,
    );
    expect(chips).toEqual([
      { key: "size", label: "Pequeño", href: "/adoptions?species=dog&sex=female&lifeStage=puppy" },
      { key: "sex", label: "Hembra", href: "/adoptions?species=dog&size=small&lifeStage=puppy" },
      { key: "lifeStage", label: "Cachorro", href: "/adoptions?species=dog&size=small&sex=female" },
    ]);
  });

  it("quitar la provincia quita también la localidad", () => {
    const chips = activeFilterChips(
      { provinceId: 10, localityId: 200 },
      { province: "Catamarca", locality: "Colonia del Valle" },
    );
    expect(chips).toEqual([
      { key: "province", label: "Catamarca", href: "/adoptions" },
      { key: "locality", label: "Colonia del Valle", href: "/adoptions?province=10" },
    ]);
  });

  it("sin nombres usa una etiqueta genérica", () => {
    const chips = activeFilterChips({ provinceId: 10, localityId: 200 }, noNames);
    expect(chips.map((chip) => chip.label)).toEqual(["Provincia", "Localidad"]);
  });
});
