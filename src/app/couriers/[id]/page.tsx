import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COURIER_BY_ID, COURIERS } from "@/lib/couriers";
import { TrackingWorkbench } from "@/components/TrackingWorkbench";

export function generateStaticParams() {
  return COURIERS.map((courier) => ({ id: courier.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const courier = COURIER_BY_ID.get(id);
  if (!courier) {
    return { title: "Courier Not Found" };
  }
  return {
    title: `${courier.name} Official Tracking`,
    description: `Enter your ${courier.name} tracking number to jump straight to ${courier.officialDomain}.`,
  };
}

export default async function CourierDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const courier = COURIER_BY_ID.get(id);
  if (!courier) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <Link href="/" className="font-semibold hover:underline">
          ← All couriers
        </Link>
      </nav>

      <section className="grid gap-3">
        <div className="flex flex-wrap items-center gap-3.5">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 place-items-center rounded-xl text-sm font-extrabold text-white"
            style={{ backgroundColor: courier.accentColor }}
          >
            {courier.shortCode}
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {courier.name} Official Tracking
            </h1>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Verified domain:{" "}
              <strong style={{ color: "var(--text-primary)" }}>
                {courier.officialDomain}
              </strong>{" "}
              · {courier.region} ({courier.countries.join(", ")})
            </p>
          </div>
        </div>

        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Typical tracking format:{" "}
          <code className="font-mono">{courier.sampleFormat}</code> ·{" "}
          {courier.supportsDeepLink
            ? "Supports direct tracking deep-link."
            : "Opens official portal and copies your tracking number to the clipboard."}
        </p>
      </section>

      <TrackingWorkbench initialCourierId={courier.id} showDirectory={false} />
    </div>
  );
}
