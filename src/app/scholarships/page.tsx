import { SiteNav } from "@/components/site-nav";
import { getSupabaseServerClient } from "@/lib/supabase-server";

type Scholarship = {
  id: string;
  title: string;
  sponsor: string;
  amount_text: string;
  apply_by: string | null;
  description: string;
};

function formatDateLabel(value: string | null) {
  if (!value) return "No deadline listed";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : `Deadline: ${date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`;
}

export default async function ScholarshipsPage() {
  const supabase = getSupabaseServerClient();
  let scholarships: Scholarship[] = [];

  if (supabase) {
    const { data, error } = await supabase
      .from("scholarships")
      .select("id, title, sponsor, amount_text, apply_by, description")
      .order("posted_at", { ascending: false });

    if (error) {
      console.error("Failed to load scholarships:", error.message);
    } else {
      scholarships = data ?? [];
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-900">
      <SiteNav />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <section className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Scholarships</h2>
            <p className="mt-2 text-slate-600">
              Funding opportunities to support your engineering education and projects.
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-600"
          >
            Submit New Scholarship
          </button>
        </section>

        <section className="space-y-5">
          {scholarships.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="h-16 bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300" />
              <div className="p-6">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">Scholarship</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{item.amount_text}</span>
                  <span className="text-slate-500">{formatDateLabel(item.apply_by)}</span>
                </div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm font-medium text-slate-500">{item.sponsor}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            </article>
          ))}
          {scholarships.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No scholarships found yet. Add rows in Supabase to populate this page.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}