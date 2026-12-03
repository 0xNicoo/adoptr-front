"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { FadersHorizontal, X } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import LocationSelector, { LocationValue } from "@/app/components/location-selector";
import Button from "@/app/components/ui/button";
import { activeFilterChips, speciesHref } from "@/lib/adoption/catalog-chips";
import { CatalogFilters as Filters, catalogHref } from "@/lib/adoption/catalog-query";
import { SIZE_LABEL, lifeStageLabel } from "@/lib/adoption/labels";
import { LifeStage } from "@/lib/api/models/adoption/life-stage";
import { PetSex } from "@/lib/api/models/adoption/pet-sex";
import { PetSize } from "@/lib/api/models/adoption/pet-size";
import { Species } from "@/lib/api/models/adoption/species";
import { Locality } from "@/lib/api/models/locality/locality";
import { Province } from "@/lib/api/models/locality/province";

const SPECIES_OPTIONS: { value: Species | undefined; label: string }[] = [
  { value: undefined, label: "Todos" },
  { value: Species.DOG, label: "Perros" },
  { value: Species.CAT, label: "Gatos" },
];

const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent-teal";

export default function CatalogFiltersMobile({
  provinces,
  initial,
  initialLocality,
}: {
  provinces: Province[];
  initial: Filters;
  initialLocality: Locality | null;
}) {
  const [open, setOpen] = useState(false);
  const chips = activeFilterChips(initial, {
    province: provinces.find((province) => province.id === initial.provinceId)?.name ?? null,
    locality: initialLocality?.displayName ?? null,
  });

  return (
    <section aria-label="Filtros" className="flex flex-col gap-3 md:hidden">
      <nav aria-label="Especie" className="grid grid-cols-3 gap-2">
        {SPECIES_OPTIONS.map((option) => {
          const active = initial.species === option.value;
          return (
            <Link
              key={option.label}
              href={speciesHref(initial, option.value)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center rounded-full border-3 border-ink text-[15px] font-bold ${focusRing} ${
                active ? "bg-ink text-surface" : "bg-surface text-ink"
              }`}
            >
              {option.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-3 border-ink bg-accent-mustard px-3.5 text-[15px] font-bold shadow-hard ${focusRing}`}
        >
          <FadersHorizontal aria-hidden={true} weight="bold" className="h-5 w-5" />
          Filtros
          {chips.length > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[12px] leading-5 text-surface">
              {chips.length}
              <span className="sr-only"> activos</span>
            </span>
          )}
        </button>
        {chips.map((chip) => (
          <Link
            key={chip.key}
            href={chip.href}
            aria-label={`Quitar filtro ${chip.label}`}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 border-ink bg-surface pr-2.5 pl-3 text-sm font-semibold ${focusRing}`}
          >
            {chip.label}
            <X aria-hidden={true} weight="bold" className="h-3.5 w-3.5" />
          </Link>
        ))}
      </div>

      {open && (
        <FiltersSheet
          onClose={() => setOpen(false)}
          provinces={provinces}
          initial={initial}
          initialLocality={initialLocality}
        />
      )}
    </section>
  );
}

function FiltersSheet({
  onClose,
  provinces,
  initial,
  initialLocality,
}: {
  onClose: () => void;
  provinces: Province[];
  initial: Filters;
  initialLocality: Locality | null;
}) {
  const router = useRouter();
  const isDog = initial.species === Species.DOG;
  const [size, setSize] = useState<PetSize | undefined>(initial.size);
  const [sex, setSex] = useState<PetSex | undefined>(initial.sex);
  const [lifeStage, setLifeStage] = useState<LifeStage | undefined>(initial.lifeStage);
  const [location, setLocation] = useState<LocationValue>({
    provinceId: initial.provinceId ?? null,
    locality: initialLocality,
  });

  function clear() {
    setSize(undefined);
    setSex(undefined);
    setLifeStage(undefined);
    setLocation({ provinceId: null, locality: null });
  }

  function apply() {
    onClose();
    router.push(
      catalogHref({
        filters: {
          species: initial.species,
          size: isDog ? size : undefined,
          sex,
          lifeStage,
          provinceId: location.provinceId ?? undefined,
          localityId: location.locality?.id,
        },
        page: 1,
      }),
    );
  }

  return (
    <Dialog open onClose={onClose} className="relative z-50 md:hidden">
      <div aria-hidden="true" className="fixed inset-0 bg-ink/60" />
      <div className="fixed inset-x-0 bottom-0 flex max-h-[90dvh]">
        <DialogPanel className="flex w-full flex-col rounded-t-card border-t-3 border-ink bg-surface">
          <div className="flex justify-center pt-2.5">
            <span aria-hidden="true" className="h-1.5 w-11 rounded-full bg-disabled" />
          </div>
          <div className="flex items-center justify-between gap-3 border-b-2 border-disabled px-5 pt-1.5 pb-3">
            <DialogTitle className="font-display text-[28px] text-primary">Filtros</DialogTitle>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar filtros"
              className={`flex size-11 cursor-pointer items-center justify-center rounded-full border-3 border-ink ${focusRing}`}
            >
              <X aria-hidden={true} weight="bold" className="h-5 w-5" />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
            {isDog && (
              <Choices
                legend="Tamaño"
                value={size}
                onChange={setSize}
                options={Object.values(PetSize).map((value) => ({ value, label: SIZE_LABEL[value] }))}
              />
            )}
            <Choices
              legend="Sexo"
              value={sex}
              onChange={setSex}
              options={[
                { value: PetSex.MALE, label: "Macho" },
                { value: PetSex.FEMALE, label: "Hembra" },
              ]}
            />
            <Choices
              legend="Edad"
              value={lifeStage}
              onChange={setLifeStage}
              options={Object.values(LifeStage).map((value) => ({ value, label: lifeStageLabel(value, initial.species) }))}
            />
            <div className="flex flex-wrap items-end gap-3">
              <LocationSelector provinces={provinces} value={location} onChange={setLocation} variant="filter" />
            </div>
          </div>

          <div className="flex gap-3 border-t-3 border-ink px-5 pt-3.5 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
            <Button variant="secondary" onClick={clear}>
              Limpiar
            </Button>
            <Button variant="cta" onClick={apply} className="flex-1">
              Ver resultados
            </Button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}

function Choices<T extends string>({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  options: { value: T; label: string }[];
}) {
  const all: { value: T | undefined; label: string }[] = [{ value: undefined, label: "Cualquiera" }, ...options];
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-bold tracking-[0.08em] text-ink-soft uppercase">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((option) => (
          <label
            key={option.label}
            className={
              "inline-flex min-h-11 cursor-pointer items-center rounded-full border-3 border-ink bg-surface px-4 text-[15px] font-bold " +
              "has-checked:bg-primary has-checked:text-surface " +
              "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent-teal"
            }
          >
            <input
              type="radio"
              name={legend}
              className="sr-only"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
