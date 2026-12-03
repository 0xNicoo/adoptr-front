"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { ChatCircleDots, X } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useRef, useState } from "react";
import { startConversationAction } from "@/actions/chat";
import Button from "@/app/components/ui/button";
import { conversationHref } from "@/lib/chat/chat-query";
import { MAX_MESSAGE_LENGTH, chatErrorMessage } from "@/lib/chat/inbox";

/** «Contactar» en el detalle de una publicación ajena: la conversación nace con el primer mensaje. */
export default function ContactOwner({
  publicationId,
  petName,
  ownerName,
  variant = "inline",
}: {
  publicationId: number;
  petName: string;
  ownerName: string;
  variant?: "inline" | "sheet";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(`¡Hola! ¿${petName} sigue en adopción?`);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const ids = useId();
  const fieldId = `${ids}-message`;
  const helpId = `${ids}-help`;

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError(null);
    const result = await startConversationAction(publicationId, text);
    if (result.ok) {
      router.push(conversationHref(result.conversation));
      return;
    }
    setSending(false);
    setError(chatErrorMessage(result.code));
  }

  function close() {
    if (!sending) setOpen(false);
  }

  const trigger = (
    <Button
      variant="cta"
      className={variant === "sheet" ? "w-full" : ""}
      onClick={() => {
        setOpen(true);
        if (variant === "inline") requestAnimationFrame(() => field.current?.focus());
      }}
    >
      <ChatCircleDots aria-hidden={true} weight="bold" className="h-5 w-5" />
      Contactar
    </Button>
  );

  const textarea = (
    <textarea
      id={fieldId}
      ref={field}
      rows={3}
      value={text}
      maxLength={MAX_MESSAGE_LENGTH}
      onChange={(event) => setText(event.target.value)}
      aria-describedby={helpId}
      className="min-h-24 w-full resize-y rounded-field border-3 border-ink bg-surface px-4 py-3 text-[16px] leading-snug focus:outline-3 focus:outline-offset-2 focus:outline-cta"
    />
  );

  const help = (
    <p id={helpId} className="text-sm text-ink-soft">
      Se abre un chat solo entre ustedes. Coordiná el encuentro en un lugar seguro: Adoptr nunca te va a pedir pagos.
    </p>
  );

  const errorLine = error && (
    <p role="alert" className="text-sm font-semibold text-danger">
      {error}
    </p>
  );

  const submitLabel = sending ? "Enviando…" : "Enviar mensaje";

  if (variant === "sheet") {
    return (
      <>
        {trigger}
        <Dialog open={open} onClose={close} className="relative z-50 md:hidden">
          <div aria-hidden="true" className="fixed inset-0 bg-ink/60" />
          <div className="fixed inset-x-0 bottom-0 flex max-h-[90dvh]">
            <DialogPanel className="flex w-full flex-col rounded-t-card border-t-3 border-ink bg-surface">
              <div className="flex justify-center pt-2.5">
                <span aria-hidden="true" className="h-1.5 w-11 rounded-full bg-disabled" />
              </div>
              <form onSubmit={send} className="flex min-h-0 flex-1 flex-col">
                <div className="flex items-center justify-between gap-3 border-b-2 border-disabled px-5 pt-1.5 pb-3">
                  <DialogTitle className="font-display text-[26px] leading-tight text-primary">
                    <label htmlFor={fieldId}>Escribile a {ownerName}</label>
                  </DialogTitle>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Cerrar"
                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-3 border-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-teal"
                  >
                    <X aria-hidden={true} weight="bold" className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-5">
                  {textarea}
                  {help}
                  {errorLine}
                </div>
                <div className="border-t-3 border-ink px-5 pt-3.5 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
                  <Button type="submit" variant="cta" className="w-full" disabled={sending || !text.trim()}>
                    {submitLabel}
                  </Button>
                </div>
              </form>
            </DialogPanel>
          </div>
        </Dialog>
      </>
    );
  }

  if (!open) return trigger;

  return (
    <form onSubmit={send} className="flex flex-col gap-3 rounded-card border-3 border-ink bg-surface p-4 shadow-card">
      <label htmlFor={fieldId} className="font-bold">
        Escribile a {ownerName}
      </label>
      {textarea}
      {help}
      {errorLine}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="cta" disabled={sending || !text.trim()}>
          {submitLabel}
        </Button>
        <Button variant="secondary" onClick={() => setOpen(false)} disabled={sending}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
