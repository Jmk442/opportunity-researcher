export function Header() {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-14 items-center px-4">
        <span className="text-lg font-semibold">AI Opportunity Researcher</span>
        <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
          Beta
        </span>
      </div>
    </header>
  );
}
