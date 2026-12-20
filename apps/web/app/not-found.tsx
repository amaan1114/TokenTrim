import { Navbar } from "@/components/layout/navbar";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-md px-5 py-28 text-center">
        <p className="num font-mono text-sm text-ink-3">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink">Page not found</h1>
        <p className="mt-3 text-[15px] text-ink-2">That page does not exist or has moved.</p>
        <ButtonLink href="/" className="mt-7">
          Back to home
        </ButtonLink>
      </main>
    </>
  );
}
