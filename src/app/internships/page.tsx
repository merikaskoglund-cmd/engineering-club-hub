import { SiteNav } from "@/components/site-nav";
import { getSupabaseServerClient } from "@/lib/supabase-server";

type Internship = {
  id: string;
  title: string;
  company: string;
  location: string;
  apply_by: string | null;
  description: string;
};

function formatDateLabel(value: string | null) {
  if (!value) return "No deadline listed";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : `Apply by ${date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`;
}

export default async function InternshipsPage() {
  const supabase = getSupabaseServerClient();
  let internships: Internship[] = [];

  if (supabase) {
    const { data, error } = await supabase
      .from("internships")
      .select("id, title, company, location, apply_by, description")
      .order("posted_at", { ascending: false });

    if (error) {
      console.error("Failed to load internships:", error.message);
    } else {
      internships = data ?? [];
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-900">
      <SiteNav />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <section className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Internships</h2>
            <p className="mt-2 text-slate-600">
              Discover opportunities shared by students, alumni, and partner organizations.
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cyan-600"
          >
            Submit New Internship
          </button>
        </section>

        <section className="space-y-5">
          {internships.map((role) => (
            <article
              key={role.id}
              className="overflow-hidden rounded-2xl border border-cyan-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="h-16 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-500" />
              <div className="p-6">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-cyan-100 px-3 py-1 text-cyan-800">Internship</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{role.location}</span>
                  <span className="text-slate-500">{formatDateLabel(role.apply_by)}</span>
                </div>
                <h3 className="text-xl font-semibold">{role.title}</h3>
                <p className="mt-1 text-sm font-medium text-slate-500">{role.company}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{role.description}</p>
              </div>
            </article>
          ))}
          {internships.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No internships found yet. Add rows in Supabase to populate this page.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}