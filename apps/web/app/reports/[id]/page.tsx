import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ReportView } from "@/components/reports/report-view";

export const metadata: Metadata = {
  title: "Optimization report",
  robots: { index: false },
};

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
        <ReportView publicId={decodeURIComponent(id)} />
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </>
  );
}
