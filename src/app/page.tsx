import { SiteNav } from "@/components/site-nav";
import { getOrgStyle } from "@/lib/org-styles";
import { getSupabaseServerClient } from "@/lib/supabase-server";

type Post = {
  id: string;
  title: string;
  organizationCode: string;
  postType: string;
  postedAt: string;
  description: string;
};

type UpcomingEvent = {
  id: string;
  title: string;
  eventStartsAt: string;
  organizationCode: string;
};

function extractOrganizationCode(value: unknown) {
  if (value && typeof value === "object" && !Array.isArray(value) && "code" in value) {
    const code = (value as { code?: unknown }).code;
    if (typeof code === "string") {
      return code;
    }
  }
  return "IEEE";
}

function formatFullDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function formatEventDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { day: value, time: "" };
  }
  return {
    day: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

export default async function Home() {
  const supabase = getSupabaseServerClient();
  let posts: Post[] = [];
  let upcomingEvents: UpcomingEvent[] = [];

  if (supabase) {
    const [{ data: postsData, error: postsError }, { data: eventsData, error: eventsError }] =
      await Promise.all([
        supabase
          .from("posts")
          .select("id, title, post_type, posted_at, description, organizations(code)")
          .order("posted_at", { ascending: false })
          .limit(20),
        supabase
          .from("posts")
          .select("id, title, event_starts_at, organizations(code)")
          .eq("post_type", "event")
          .not("event_starts_at", "is", null)
          .order("event_starts_at", { ascending: true })
          .limit(4),
      ]);

    if (postsError) {
      console.error("Failed to load feed posts:", postsError.message);
    }
    if (eventsError) {
      console.error("Failed to load upcoming events:", eventsError.message);
    }

    posts =
      postsData?.map((row) => ({
        id: row.id,
        title: row.title,
        postType: row.post_type,
        postedAt: row.posted_at,
        description: row.description,
        organizationCode: extractOrganizationCode(row.organizations),
      })) ?? [];

    upcomingEvents =
      eventsData?.flatMap((row) => {
        if (!row.event_starts_at) return [];
        const orgCode = extractOrganizationCode(row.organizations);
        return [
          {
            id: row.id,
            title: row.title,
            eventStartsAt: row.event_starts_at,
            organizationCode: orgCode,
          },
        ];
      }) ?? [];
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-900">
      <SiteNav />

      <main className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="mb-8">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Main Feed</h2>
            <p className="mt-2 text-slate-600">
              Updates from engineering organizations, opportunities, and student stories.
            </p>
          </div>

          <div className="space-y-6">
            {posts.map((post) => {
              const style = getOrgStyle(post.organizationCode);
              return (
                <article
                  key={post.id}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ${style.border}`}
                >
                  <div className={`h-20 w-full bg-gradient-to-r ${style.header}`} />
                  <div className="p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium">
                      <span className={`rounded-full px-3 py-1 ${style.badge}`}>
                        {post.organizationCode}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                        {post.postType}
                      </span>
                      <span className="text-slate-500">{formatFullDate(post.postedAt)}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900">{post.title}</h3>
                    <p className="mt-3 leading-relaxed text-slate-600">{post.description}</p>
                  </div>
                </article>
              );
            })}
            {posts.length === 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                No posts found yet. Add rows to the `posts` table in Supabase to populate the feed.
              </div>
            )}
          </div>
        </section>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
          <h3 className="text-lg font-semibold text-slate-900">Upcoming Events</h3>
          <p className="mt-1 text-sm text-slate-600">
            Calendar snapshot for club activities and workshops.
          </p>
          <div className="mt-5 space-y-4">
            {upcomingEvents.map((event) => {
              const style = getOrgStyle(event.organizationCode);
              const eventDate = formatEventDate(event.eventStartsAt);
              return (
                <div
                  key={event.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:bg-slate-100"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{eventDate.day}</span>
                    <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                  </div>
                  <p className="text-sm font-medium text-slate-800">{event.title}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className={`rounded-full px-2.5 py-1 ${style.badge}`}>
                      {event.organizationCode}
                    </span>
                    <span className="text-slate-500">{eventDate.time}</span>
                  </div>
                </div>
              );
            })}
            {upcomingEvents.length === 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                No upcoming events yet. Add `event` posts with `event_starts_at` values.
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
