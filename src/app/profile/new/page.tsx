import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/api";
import { getProvinces } from "@/lib/api/calls/location";
import { getGooglePhotoUrl, getMyProfile } from "@/lib/api/calls/profile";
import { Province } from "@/lib/api/models/locality/province";
import ProfileForm from "./profile-form";

export const metadata: Metadata = {
  title: "Completá tu perfil — Adoptr",
};

type PageState =
  | { kind: "form"; provinces: Province[]; googlePhotoUrl: string | null }
  | { kind: "has-profile" }
  | { kind: "unauthenticated" }
  | { kind: "error" };

async function loadState(): Promise<PageState> {
  try {
    if (await getMyProfile()) {
      return { kind: "has-profile" };
    }
    const [provinces, googlePhotoUrl] = await Promise.all([
      getProvinces(),
      getGooglePhotoUrl().catch(() => null),
    ]);
    return { kind: "form", provinces, googlePhotoUrl };
  } catch (error) {
    if (error instanceof ApiError && error.code === "UNAUTHENTICATED") {
      return { kind: "unauthenticated" };
    }
    return { kind: "error" };
  }
}

export default async function NewProfilePage() {
  const state = await loadState();

  // redirect() lanza una excepción interna de Next: se llama fuera del try.
  if (state.kind === "unauthenticated") redirect("/login");
  if (state.kind === "has-profile") redirect("/profile");

  return (
    <div className="halftone min-h-[calc(100vh-5rem)] bg-paper px-5 pt-5 pb-36 md:px-4 md:pt-12 md:pb-16">
      {state.kind === "form" ? (
        <ProfileForm provinces={state.provinces} googlePhotoUrl={state.googlePhotoUrl} />
      ) : (
        <div role="alert" className="mx-auto max-w-2xl rounded-card border-3 border-ink bg-surface p-8 shadow-panel">
          <h1 className="font-display text-4xl text-primary">No pudimos cargar el formulario</h1>
          <p className="mt-3 text-[17px]">Probá de nuevo en unos minutos.</p>
        </div>
      )}
    </div>
  );
}
