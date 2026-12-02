
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CheckSquare,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  LayoutDashboard,
  Search,
  Settings2,
  Users,
  Workflow,
  Zap,
} from "lucide-react";

type Intern = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department?: string;
  university?: string;
  status: "ACTIVE" | "INACTIVE";
};

type Internship = {
  id: string;
  title: string;
  company: string;
  status: "PLANNED" | "ACTIVE" | "COMPLETED";
  supervisorName: string;
  startDate: string;
  endDate: string;
  internIds: string[];
};

type Task = {
  id: string;
  title: string;
  description?: string;
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate?: string;
  internId: string;
  internshipId: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

type Section = "overview" | "interns" | "internships" | "tasks";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "interns", label: "Interns", icon: Users },
  { id: "internships", label: "Internships", icon: BriefcaseBusiness },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
] as const;

const sectionTitles: Record<Section, string> = {
  overview: "Overview",
  interns: "Intern directory",
  internships: "Internships",
  tasks: "Task management",
};

function formatDate(date?: string) {
  if (!date) return "No deadline";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function initials(firstName: string, lastName: string) {
  return `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase();
}

function statusClass(status: string) {
  switch (status) {
    case "ACTIVE":
      return "status-active";
    case "INACTIVE":
      return "status-inactive";
    case "COMPLETED":
      return "status-completed";
    case "IN_PROGRESS":
      return "status-progress";
    case "PLANNED":
    case "TODO":
      return "status-pending";
    default:
      return "status-inactive";
  }
}

function StatusBadge({ status }: { status: string }) {
  const label = status.replaceAll("_", " ").toLowerCase();

  return (
    <span className={`status-pill ${statusClass(status)}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}

function Avatar({
  firstName,
  lastName,
  size = "normal",
}: {
  firstName: string;
  lastName: string;
  size?: "normal" | "small";
}) {
  const colors = [
    "bg-[#303B2A] text-[#D5FF70]",
    "bg-[#302A46] text-[#B9A8FF]",
    "bg-[#293A43] text-[#8EDCF0]",
    "bg-[#46352D] text-[#F2B78D]",
  ];

  const colorIndex =
    (firstName.charCodeAt(0) + lastName.charCodeAt(0)) % colors.length;

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${
        size === "small" ? "h-8 w-8 text-[10px]" : "h-10 w-10 text-xs"
      } ${colors[colorIndex]}`}
    >
      {initials(firstName, lastName)}
    </div>
  );
}

function Sidebar({
  active,
  onNavigate,
}: {
  active: Section;
  onNavigate: (section: Section) => void;
}) {
  return (
    <aside className="sidebar">
      <div className="mb-11 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D5FF70] text-[#18210D] shadow-[0_0_25px_rgba(213,255,112,0.13)]">
          <Workflow size={22} strokeWidth={2.4} />
        </div>

        <div className="brand-label">
          <div className="text-[17px] font-bold tracking-tight text-white">
            stageflow<span className="text-[#D5FF70]">.</span>
          </div>
          <div className="text-[10px] tracking-[0.15em] text-[#768294]">
            WORKSPACE
          </div>
        </div>
      </div>

      <div className="sidebar-section-label mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-[#657184]">
        WORKSPACE
      </div>

      <nav className="flex flex-col gap-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`nav-item ${isActive ? "active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span className="nav-label text-[13px] font-medium">
                {item.label}
              </span>

              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#D5FF70]" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-section-label mb-3 mt-10 px-3 text-[10px] font-bold tracking-[0.16em] text-[#657184]">
        PREFERENCES
      </div>

      <button className="nav-item" onClick={() => alert("Settings will be available in a later milestone.")}>
        <Settings2 size={18} strokeWidth={1.8} />
        <span className="nav-label text-[13px]">Settings</span>
      </button>

      <button className="nav-item" onClick={() => alert("Help center will be available in a later milestone.")}>
        <CircleHelp size={18} strokeWidth={1.8} />
        <span className="nav-label text-[13px]">Help center</span>
      </button>

      <div className="mt-auto">
        <div className="mb-4 rounded-xl border border-[#303B36] bg-gradient-to-br from-[#202A25] to-[#19211E] p-3 brand-label">
          <div className="mb-2 flex items-center gap-2 text-[#D5FF70]">
            <Zap size={15} />
            <span className="text-[11px] font-semibold">Workspace status</span>
          </div>
          <p className="text-[11px] leading-5 text-[#A5B0A7]">
            Your internship workspace is ready for action.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#65D9A1]" />
            <span className="text-[10px] text-[#65D9A1]">System online</span>
          </div>
        </div>

        <div className="sidebar-footer-content flex items-center gap-3 border-t border-[#29313D] pt-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#303B2A] text-xs font-bold text-[#D5FF70]">
            AD
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#E8ECF2]">
              Workspace Admin
            </p>
            <p className="text-[10px] text-[#7D899A]">Administrator</p>
          </div>
          <ChevronDown size={15} className="text-[#788496]" />
        </div>
      </div>
    </aside>
  );
}

function Topbar({
  active,
  search,
  setSearch,
}: {
  active: Section;
  search: string;
  setSearch: (value: string) => void;
}) {
  return (
    <header className="topbar">
      <div className="flex min-w-0 items-center gap-3">
        <div className="hidden items-center gap-2 text-xs text-[#778396] sm:flex">
          <span>Workspace</span>
          <span className="text-[#414B59]">/</span>
        </div>
        <h1 className="truncate text-sm font-semibold text-[#EDF0F5]">
          {sectionTitles[active]}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden w-56 md:block">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#718095]"
          />
          <input
            className="search-field h-9 pl-9 pr-12 text-xs"
            placeholder="Search workspace..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-[#374151] px-1.5 py-0.5 text-[9px] text-[#778396]">
            /
          </span>
        </div>

        <button
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A3240] text-[#AAB4C3] transition hover:bg-[#202631]"
          onClick={() => alert("Notifications will be added later.")}
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#D5FF70]" />
        </button>

        <div className="hidden h-8 w-px bg-[#2A3240] sm:block" />

        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#53613C] bg-[#303B2A] text-[10px] font-bold text-[#D5FF70]">
            AD
          </div>
          <div className="hidden sm:block">
            <p className="text-[11px] font-semibold text-[#E7EAF0]">
              Admin
            </p>
            <p className="text-[10px] text-[#7D899A]">Workspace owner</p>
          </div>
        </div>
      </div>
    </header>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent = "lime",
  trend,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
  accent?: "lime" | "violet" | "blue" | "orange";
  trend?: string;
}) {
  const accentStyles = {
    lime: "bg-[#303B2A] text-[#D5FF70]",
    violet: "bg-[#302A46] text-[#B9A8FF]",
    blue: "bg-[#263943] text-[#8EDCF0]",
    orange: "bg-[#42332B] text-[#F2B78D]",
  };

  return (
    <div className="panel panel-hover p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[#929DAE]">{title}</p>
          <p className="mt-3 text-[30px] font-semibold tracking-[-0.05em] text-[#F4F6F9]">
            {value.toString().padStart(2, "0")}
          </p>
        </div>

        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentStyles[accent]}`}>
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-[#29313D] pt-3">
        {trend && (
          <span className="flex items-center gap-1 text-[10px] font-semibold text-[#65D9A1]">
            <ArrowUpRight size={13} />
            {trend}
          </span>
        )}
        <span className="text-[10px] text-[#778396]">{description}</span>
      </div>
    </div>
  );
}

function Dashboard({
  interns,
  internships,
  tasks,
}: {
  interns: Intern[];
  internships: Internship[];
  tasks: Task[];
}) {
  const activeInterns = interns.filter((intern) => intern.status === "ACTIVE").length;
  const activeInternships = internships.filter((item) => item.status === "ACTIVE").length;
  const completedTasks = tasks.filter((task) => task.status === "COMPLETED").length;
  const pendingTasks = tasks.filter((task) => task.status !== "COMPLETED").length;

  const completionRate =
    tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const recentTasks = [...tasks]
    .sort((a, b) => {
      return (
        new Date(b.dueDate ?? b.id).getTime() -
        new Date(a.dueDate ?? a.id).getTime()
      );
    })
    .slice(0, 5);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#91A078]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D5FF70]" />
            Workspace overview
          </div>
          <h2 className="text-[26px] font-semibold tracking-tight text-white">
            Good to see you<span className="text-[#D5FF70]">.</span>
          </h2>
          <p className="mt-1 text-xs text-[#8995A7]">
            Here&apos;s what&apos;s happening across your workspace.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#2A3240] bg-[#171D26] px-3 py-2 text-[11px] text-[#AAB4C3]">
          <Activity size={14} className="text-[#D5FF70]" />
          Live workspace data
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total interns"
          value={interns.length}
          description={`${activeInterns} currently active`}
          icon={Users}
          accent="lime"
        />
        <StatCard
          title="Internships"
          value={internships.length}
          description={`${activeInternships} currently active`}
          icon={BriefcaseBusiness}
          accent="violet"
        />
        <StatCard
          title="Total tasks"
          value={tasks.length}
          description={`${pendingTasks} still in progress or pending`}
          icon={CheckSquare}
          accent="blue"
        />
        <StatCard
          title="Completion rate"
          value={completionRate}
          description={`${completedTasks} completed tasks`}
          icon={Activity}
          accent="orange"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="panel min-w-0 p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#F0F3F7]">
                Task activity
              </h3>
              <p className="mt-1 text-[11px] text-[#7F8B9E]">
                Current distribution across your workspace
              </p>
            </div>
            <div className="rounded-lg border border-[#303947] px-2.5 py-1.5 text-[10px] text-[#AAB4C3]">
              All tasks
            </div>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div
              className="relative mx-auto flex h-40 w-40 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(
                  #D5FF70 0% ${tasks.length ? (completedTasks / tasks.length) * 100 : 0}%,
                  #9275FF ${tasks.length ? (completedTasks / tasks.length) * 100 : 0}% ${tasks.length ? ((completedTasks + tasks.filter(t => t.status === "IN_PROGRESS").length) / tasks.length) * 100 : 0}%,
                  #384354 ${tasks.length ? ((completedTasks + tasks.filter(t => t.status === "IN_PROGRESS").length) / tasks.length) * 100 : 0}% 100%
                )`,
              }}
            >
              <div className="flex h-[116px] w-[116px] flex-col items-center justify-center rounded-full bg-[#191F29]">
                <span className="text-3xl font-semibold tracking-tight text-white">
                  {completionRate}%
                </span>
                <span className="mt-1 text-[10px] text-[#8995A7]">Completed</span>
              </div>
            </div>

            <div className="flex-1 space-y-5">
              {[
                {
                  label: "Completed",
                  count: completedTasks,
                  color: "#D5FF70",
                },
                {
                  label: "In progress",
                  count: tasks.filter((task) => task.status === "IN_PROGRESS").length,
                  color: "#9275FF",
                },
                {
                  label: "To do",
                  count: tasks.filter((task) => task.status === "TODO").length,
                  color: "#526176",
                },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#AAB4C3]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: item.color }}
                      />
                      {item.label}
                    </div>
                    <span className="text-xs font-semibold text-white">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#303947]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${tasks.length ? (item.count / tasks.length) * 100 : 0}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#F0F3F7]">
                Workspace snapshot
              </h3>
              <p className="mt-1 text-[11px] text-[#7F8B9E]">
                Your current activity
              </p>
            </div>
            <Command size={17} className="text-[#8390A2]" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-[#202731] p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#303B2A] text-[#D5FF70]">
                  <Users size={17} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#E5E9EF]">
                    Active interns
                  </p>
                  <p className="text-[10px] text-[#7F8B9E]">
                    Currently participating
                  </p>
                </div>
              </div>
              <span className="text-lg font-semibold text-white">
                {activeInterns}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-[#202731] p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#302A46] text-[#B9A8FF]">
                  <BriefcaseBusiness size={17} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#E5E9EF]">
                    Active internships
                  </p>
                  <p className="text-[10px] text-[#7F8B9E]">
                    Currently running
                  </p>
                </div>
              </div>
              <span className="text-lg font-semibold text-white">
                {activeInternships}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-[#202731] p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#263943] text-[#8EDCF0]">
                  <Clock3 size={17} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#E5E9EF]">
                    Outstanding tasks
                  </p>
                  <p className="text-[10px] text-[#7F8B9E]">
                    Not yet completed
                  </p>
                </div>
              </div>
              <span className="text-lg font-semibold text-white">
                {pendingTasks}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#29313D] px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-[#F0F3F7]">
              Recent tasks
            </h3>
            <p className="mt-1 text-[11px] text-[#7F8B9E]">
              Latest tasks from your workspace
            </p>
          </div>
          <span className="text-[11px] text-[#A5B0C0]">
            {tasks.length} total
          </span>
        </div>

        {recentTasks.length === 0 ? (
          <EmptyState message="No tasks yet. Your tasks will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-wider text-[#718095]">
                  <th className="px-5 py-3">Task</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map((task) => (
                  <tr key={task.id} className="table-row">
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-[#E6EAF0]">
                        {task.title}
                      </p>
                      <p className="mt-1 text-[10px] text-[#778396]">
                        {task.description || "No description"}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#AAB4C3]">
                      {task.priority}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#AAB4C3]">
                      {formatDate(task.dueDate)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={task.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center px-5 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#242C37] text-[#8793A5]">
        <Workflow size={20} />
      </div>
      <p className="text-xs text-[#9BA6B6]">{message}</p>
    </div>
  );
}

function InternsView({
  interns,
  search,
}: {
  interns: Intern[];
  search: string;
}) {
  const filtered = interns.filter((intern) =>
    `${intern.firstName} ${intern.lastName} ${intern.email} ${intern.department ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            Intern directory
          </h2>
          <p className="mt-2 text-xs text-[#8995A7]">
            Manage and view everyone in your internship workspace.
          </p>
        </div>
        <div className="rounded-lg border border-[#2A3240] bg-[#171D26] px-3 py-2 text-xs text-[#AAB4C3]">
          {interns.length} interns
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#29313D] px-5 py-4">
          <h3 className="text-sm font-semibold text-white">All interns</h3>
          <span className="text-[11px] text-[#8995A7]">
            {filtered.length} results
          </span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="No interns match your search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[#1A202A] text-[10px] uppercase tracking-wider text-[#718095]">
                <tr>
                  <th className="px-5 py-3">Intern</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">University</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((intern) => (
                  <tr key={intern.id} className="table-row">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar firstName={intern.firstName} lastName={intern.lastName} />
                        <div>
                          <p className="text-xs font-semibold text-[#E8ECF2]">
                            {intern.firstName} {intern.lastName}
                          </p>
                          <p className="mt-1 text-[10px] text-[#778396]">
                            {intern.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#AAB4C3]">
                      {intern.department || "—"}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#AAB4C3]">
                      {intern.university || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={intern.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function InternshipsView({ internships }: { internships: Internship[] }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          Internships
        </h2>
        <p className="mt-2 text-xs text-[#8995A7]">
          Track programs, supervisors and participating interns.
        </p>
      </div>

      {internships.length === 0 ? (
        <div className="panel">
          <EmptyState message="No internships have been created yet." />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {internships.map((internship) => (
            <div key={internship.id} className="panel panel-hover p-5">
              <div className="mb-5 flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#302A46] text-[#B9A8FF]">
                  <BriefcaseBusiness size={19} />
                </div>
                <StatusBadge status={internship.status} />
              </div>

              <h3 className="text-base font-semibold text-white">
                {internship.title}
              </h3>
              <p className="mt-1 text-xs text-[#8995A7]">
                {internship.company}
              </p>

              <div className="mt-6 space-y-3 border-t border-[#2A3240] pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#7F8B9E]">Supervisor</span>
                  <span className="text-[#D5DAE3]">
                    {internship.supervisorName}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#7F8B9E]">Start date</span>
                  <span className="text-[#D5DAE3]">
                    {formatDate(internship.startDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#7F8B9E]">End date</span>
                  <span className="text-[#D5DAE3]">
                    {formatDate(internship.endDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#7F8B9E]">Assigned interns</span>
                  <span className="font-semibold text-[#D5FF70]">
                    {internship.internIds?.length ?? 0}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TasksView({ tasks }: { tasks: Task[] }) {
  const groups = [
    { status: "TODO", title: "To do", color: "#F5BD65" },
    { status: "IN_PROGRESS", title: "In progress", color: "#B9A8FF" },
    { status: "COMPLETED", title: "Completed", color: "#65D9A1" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          Task management
        </h2>
        <p className="mt-2 text-xs text-[#8995A7]">
          Keep track of assignments, priorities and progress.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {groups.map((group) => {
          const groupTasks = tasks.filter((task) => task.status === group.status);

          return (
            <div key={group.status} className="panel min-h-[300px] p-4">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: group.color }}
                  />
                  <h3 className="text-xs font-semibold text-[#E8ECF2]">
                    {group.title}
                  </h3>
                  <span className="rounded-md bg-[#29313D] px-2 py-0.5 text-[10px] text-[#9CA8B8]">
                    {groupTasks.length}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {groupTasks.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#364050] p-5 text-center text-[11px] text-[#778396]">
                    No tasks here
                  </p>
                ) : (
                  groupTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-lg border border-[#303947] bg-[#202631] p-4 transition hover:border-[#53613C]"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-[10px] text-[#8390A2]">
                          {task.priority} PRIORITY
                        </span>
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            task.priority === "HIGH"
                              ? "bg-[#FF777F]"
                              : task.priority === "MEDIUM"
                                ? "bg-[#F5BD65]"
                                : "bg-[#65D9A1]"
                          }`}
                        />
                      </div>
                      <p className="text-xs font-semibold leading-5 text-[#EDF0F5]">
                        {task.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-[#8995A7]">
                        {task.description || "No description provided."}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-[#303947] pt-3">
                        <span className="flex items-center gap-1.5 text-[10px] text-[#8995A7]">
                          <Clock3 size={12} />
                          {formatDate(task.dueDate)}
                        </span>
                        <span className="text-[10px] text-[#AAB4C3]">
                          Task
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Home() {
  const [active, setActive] = useState<Section>("overview");
  const [search, setSearch] = useState("");
  const [interns, setInterns] = useState<Intern[]>([]);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  

  useEffect(() => {
  let cancelled = false;

  const fetchData = async () => {
    try {
      const [internResponse, internshipResponse, taskResponse] =
        await Promise.all([
          fetch("/api/interns"),
          fetch("/api/internships"),
          fetch("/api/tasks"),
        ]);

      if (
        !internResponse.ok ||
        !internshipResponse.ok ||
        !taskResponse.ok
      ) {
        throw new Error("One or more API requests failed.");
      }

      const [internData, internshipData, taskData] = await Promise.all([
        internResponse.json() as Promise<ApiResponse<Intern[]>>,
        internshipResponse.json() as Promise<ApiResponse<Internship[]>>,
        taskResponse.json() as Promise<ApiResponse<Task[]>>,
      ]);

      if (!internData.success || !internshipData.success || !taskData.success) {
        throw new Error("The API returned an unsuccessful response.");
      }

      if (!cancelled) {
        setInterns(internData.data);
        setInternships(internshipData.data);
        setTasks(taskData.data);
        setError("");
      }
    } catch (err) {
      console.error(err);

      if (!cancelled) {
        setError(
          "We couldn't load your workspace data. Check your API and database connection."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void fetchData();

  return () => {
    cancelled = true;
  };
}, [reloadKey]);

  const pageContent = useMemo(() => {
    if (active === "interns") {
      return <InternsView interns={interns} search={search} />;
    }

    if (active === "internships") {
      return <InternshipsView internships={internships} />;
    }

    if (active === "tasks") {
      return <TasksView tasks={tasks} />;
    }

    return (
      <Dashboard
        interns={interns}
        internships={internships}
        tasks={tasks}
      />
    );
  }, [active, interns, internships, tasks, search]);

  return (
    <div className="app-shell">
      <Sidebar active={active} onNavigate={setActive} />

      <main className="main-area">
        <Topbar active={active} search={search} setSearch={setSearch} />

        <div className="content-area">
          {error && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#754247] bg-[#321F25] px-4 py-3">
              <p className="text-xs text-[#FF9DA3]">{error}</p>
              <button
                onClick={() => {
  setLoading(true);
  setError("");
  setReloadKey((current) => current + 1);
}}
                className="text-xs font-semibold text-[#FFB7BB] underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#394434] border-t-[#D5FF70]" />
              <p className="mt-4 text-xs text-[#8995A7]">
                Loading your workspace...
              </p>
            </div>
          ) : (
            pageContent
          )}

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#252D39] pt-5 text-[10px] text-[#657184]">
            <span>StageFlow Workspace · Built for better collaboration</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#65D9A1]" />
              Application connected
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}
