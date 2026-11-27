// Shows a route with its colour (routes have a colour in the contract, for example "#1D4ED8").
export function RouteChip({ colour = "#1D4ED8", name }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
      <span className="size-3 rounded-full" style={{ backgroundColor: colour }} aria-hidden="true" />
      {name}
    </span>
  );
}
