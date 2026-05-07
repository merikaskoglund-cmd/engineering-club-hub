import { SiteNav } from "@/components/site-nav";

type CourseCategory = {
  category: string;
  courses: string[];
  color: string;
};

const courseCategories: CourseCategory[] = [
  {
    category: "Foundations",
    courses: ["Calculus I", "Calculus II", "Physics for Engineers", "Engineering Computing"],
    color: "from-indigo-500 via-violet-500 to-purple-500",
  },
  {
    category: "Mechanical & Manufacturing",
    courses: [
      "Statics",
      "Dynamics",
      "Thermodynamics",
      "Manufacturing Processes",
      "Machine Design",
    ],
    color: "from-rose-500 via-pink-500 to-fuchsia-400",
  },
  {
    category: "Electrical & Computer",
    courses: [
      "Circuit Analysis",
      "Digital Logic",
      "Signals and Systems",
      "Embedded Systems",
      "Control Systems",
    ],
    color: "from-cyan-500 via-sky-500 to-blue-500",
  },
  {
    category: "Industrial & Systems",
    courses: [
      "Engineering Statistics",
      "Operations Research",
      "Supply Chain Systems",
      "Human Factors",
      "Quality Engineering",
    ],
    color: "from-amber-400 via-orange-400 to-yellow-300",
  },
];

export default function ClassesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 text-slate-900">
      <SiteNav />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <section className="mb-8">
          <h2 className="text-3xl font-semibold tracking-tight">Classes</h2>
          <p className="mt-2 text-slate-600">
            Common engineering coursework organized by category.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          {courseCategories.map((group) => (
            <article
              key={group.category}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className={`h-16 bg-gradient-to-r ${group.color}`} />
              <div className="p-6">
                <h3 className="text-lg font-semibold text-slate-900">{group.category}</h3>
                <ul className="mt-4 space-y-2">
                  {group.courses.map((course) => (
                    <li key={course} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                      {course}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}