// Standalone client-policy masthead. Consumer and interpreter guides have their own layouts.
export default function PoliciesLayout({ palette, children }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-14">
      <header className="border-b pb-6" style={{ borderColor: palette.border }}>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl" style={{ color: palette.charcoal }}>Client policies</h1>
        <p className="mt-3 max-w-3xl text-base leading-7" style={{ color: palette.body }}>Booking, billing, cancellation and assignment expectations.</p>
      </header>
      <div className="mt-7 md:mt-9">{children}</div>
    </div>
  );
}
