import { Link } from "react-router-dom";
import { Trello, Github, Zap, BarChart2, TestTube2, Layers } from "lucide-react";

const features = [
  {
    icon: Trello,
    title: "Kanban Board",
    description:
      "Drag-and-drop task management with Redux Toolkit normalized state. Create boards, columns, and cards. Priority labels, due dates, and cross-column moves.",
    href: "/kanban",
    color: "bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400",
    badge: "Redux Toolkit · dnd-kit",
  },
  {
    icon: Github,
    title: "GitHub Dashboard",
    description:
      "Search any GitHub user to see their profile, repositories, language breakdown, and activity stats — all powered by TanStack Query with smart caching.",
    href: "/github",
    color: "bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-400",
    badge: "React Query · Zustand · Recharts",
  },
];

const techStack = [
  { icon: Layers, label: "Redux Toolkit", sub: "Normalized entity adapters" },
  { icon: Zap, label: "TanStack Query v5", sub: "Server state & caching" },
  { icon: BarChart2, label: "Recharts", sub: "Language pie chart" },
  { icon: TestTube2, label: "Vitest + RTL", sub: "Unit & integration tests" },
];

export function HomePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-14 space-y-16">
      {/* Hero */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">
          Dev<span className="text-primary-600 dark:text-primary-400">Board</span>
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto leading-relaxed">
          A portfolio-grade React application showcasing modern frontend architecture — normalized Redux state, server-state caching, drag-and-drop, and data visualization.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {["React 18", "TypeScript", "Vite", "Tailwind CSS"].map((t) => (
            <span key={t} className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full font-mono">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid sm:grid-cols-2 gap-5">
        {features.map(({ icon: Icon, title, description, href, color, badge }) => (
          <Link
            key={href}
            to={href}
            className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-lg transition-all duration-200"
          >
            <div className={`inline-flex p-3 rounded-xl ${color} mb-4`}>
              <Icon className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              {title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-4">{description}</p>
            <span className="text-xs font-mono text-gray-400 dark:text-gray-500">{badge}</span>
          </Link>
        ))}
      </div>

      {/* Tech stack grid */}
      <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest text-center mb-6">Tech Stack</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {techStack.map(({ icon: Icon, label, sub }) => (
            <div key={label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center">
              <Icon className="h-5 w-5 mx-auto text-primary-500 mb-2" />
              <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">{label}</div>
              <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
