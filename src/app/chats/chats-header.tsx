export default function ChatsHeader({ className = "" }: { className?: string }) {
  return (
    <header className={className}>
      <h1 className="font-display text-[36px] leading-tight text-primary md:text-[52px]">Mis chats</h1>
      <p className="mt-1 hidden text-[17px] text-ink-soft md:block">
        Ordenados por publicación: primero elegís la mascota, después la persona.
      </p>
    </header>
  );
}
