import { MapPinIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import type { ReactNode } from "react";
import { ProfileType } from "@/lib/api/models/profile/profile-type";
import { PublicProfile } from "@/lib/api/models/profile/public-profile";
import { initials, profileDisplayName } from "@/lib/profile/display";

// Tarjeta lateral de un perfil (propio o ajeno): foto o iniciales, nombre, ubicación y descripción.
// Las organizaciones llevan además su etiqueta, redes y web.

export default function ProfileCard({
  profile,
  photoAction,
  actions,
}: {
  profile: PublicProfile;
  photoAction?: ReactNode;
  actions?: ReactNode;
}) {
  const name = profileDisplayName(profile);
  const organization = profile.profileType === ProfileType.ORGANIZATION ? profile : null;

  return (
    <section
      aria-labelledby="profile-name"
      className="overflow-hidden rounded-card border-3 border-ink bg-surface shadow-panel"
    >
      <div className="halftone hidden h-28 border-b-3 border-ink bg-cta md:block" />
      <div className="flex flex-col gap-3.5 p-4 md:-mt-20 md:items-center md:gap-4 md:px-6 md:pt-0 md:pb-7">
        <div className="flex items-center gap-3.5 md:flex-col md:gap-4">
          <div className="relative shrink-0">
            <div className="relative flex size-21 items-center justify-center overflow-hidden rounded-full border-3 border-ink bg-accent-teal shadow-hard md:size-36 md:border-4 md:shadow-card">
              {profile.photoUrl ? (
                <Image src={profile.photoUrl} alt={`Foto de ${name}`} fill unoptimized className="object-cover" />
              ) : (
                <span aria-hidden="true" className="font-display text-3xl text-ink md:text-5xl">
                  {initials(name)}
                </span>
              )}
            </div>
            {photoAction}
          </div>

          <div className="flex min-w-0 flex-col items-start gap-1 md:items-center md:gap-2 md:text-center">
            <h1 id="profile-name" className="font-display text-[28px] leading-tight break-words text-primary md:text-[36px]">
              {name}
            </h1>
            {organization && (
              <span className="rounded-full border-2 border-ink bg-accent-mustard px-3 py-0.5 text-[12px] font-semibold tracking-[0.08em] uppercase md:px-3.5 md:py-1 md:text-[13px]">
                Organización
              </span>
            )}
            <p className="flex items-center gap-1 text-sm text-ink-soft md:hidden">
              <MapPinIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
              {profile.locality.displayName}, {profile.province.name}
            </p>
          </div>
        </div>

        <p className="hidden items-center gap-1.5 text-center text-[15px] text-ink-soft md:flex">
          <MapPinIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
          {profile.locality.displayName}, {profile.province.name}
        </p>

        <p className="w-full text-[15px] leading-relaxed whitespace-pre-line md:rounded-field md:border-3 md:border-ink md:p-4">
          {profile.description}
        </p>

        {organization && (organization.instagram || organization.facebook || organization.website) && (
          <dl className="grid w-full grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[15px]">
            {organization.instagram && (
              <>
                <dt className="font-semibold">Instagram</dt>
                <dd className="break-all">{organization.instagram}</dd>
              </>
            )}
            {organization.facebook && (
              <>
                <dt className="font-semibold">Facebook</dt>
                <dd className="break-all">{organization.facebook}</dd>
              </>
            )}
            {organization.website && (
              <>
                <dt className="font-semibold">Sitio web</dt>
                <dd className="break-all">
                  <a href={organization.website} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    {organization.website}
                  </a>
                </dd>
              </>
            )}
          </dl>
        )}

        {actions}
      </div>
    </section>
  );
}
