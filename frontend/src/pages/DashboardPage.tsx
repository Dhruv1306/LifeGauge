import React, { useState, useEffect, useCallback } from "react";
import { api } from "../api/client";
import { Navbar } from "../components/common/Navbar";
import { AppFooter } from "../components/common/AppFooter";
import { ScoreGauges } from "../components/dashboard/ScoreGauges";
import { HabitMatrix } from "../components/charts/HabitMatrix";
import { StockMomentum } from "../components/charts/StockMomentum";
import { TimeDistribution } from "../components/charts/TimeDistribution";
import { TodayTaskList, TaskItem } from "../components/tasks/TodayTaskList";
import { TimeLoggerModal } from "../components/dashboard/TimeLoggerModal";
import { TaskCreateModal } from "../components/tasks/TaskCreateModal";
import { HabitCreateModal } from "../components/habits/HabitCreateModal";
import { DeleteAccountModal } from "../components/common/DeleteAccountModal";
import { useAuth } from "../context/AuthContext";
import { Calendar, RefreshCw, Plus, Clock, Flame, AlertTriangle } from "lucide-react";

export const DashboardPage: React.FC = () => {
  const { deleteAccount } = useAuth();
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().split("T")[0]
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [dailyData, setDailyData] = useState<any>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch daily analytics (Score, tier, deltas)
      const analyticsRes = await api.get(`/analytics/daily?date=${selectedDate}`);
      if (analyticsRes.data.success) {
        setDailyData(analyticsRes.data);
      }

      // 2. Fetch tasks for selected date
      const tasksRes = await api.get(`/tasks?dueDate=${selectedDate}`);
      if (tasksRes.data.success) {
        setTasks(tasksRes.data.tasks);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData, refreshKey]);

  const triggerGlobalRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const isToday = selectedDate === new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-olive-50 dark:bg-slate-950 transition-colors duration-200">
      <Navbar />

      <main className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-4 sm:space-y-6">
        {/* Cockpit Date Bar & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-white/90 dark:bg-slate-900/60 p-3 sm:p-4 rounded-2xl border border-olive-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-olive-100/70 dark:bg-slate-800/80 px-2.5 sm:px-3 py-1.5 border border-olive-300 dark:border-slate-700/60">
              <Calendar className="h-4 w-4 text-olive-700 dark:text-emerald-400 shrink-0" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-mono font-medium text-olive-900 dark:text-white focus:outline-none cursor-pointer"
              />
            </div>

            {isToday ? (
              <span className="rounded-full bg-olive-200/80 dark:bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-olive-800 dark:text-emerald-400 border border-olive-300 dark:border-emerald-500/20 whitespace-nowrap">
                Today&apos;s Focus
              </span>
            ) : (
              <button
                onClick={() => setSelectedDate(new Date().toISOString().split("T")[0])}
                className="text-xs text-olive-600 dark:text-slate-400 hover:text-olive-900 dark:hover:text-emerald-400 underline whitespace-nowrap"
              >
                Jump to Today
              </button>
            )}

            <button
              onClick={triggerGlobalRefresh}
              title="Refresh Cockpit"
              className="rounded-lg p-1.5 text-olive-600 dark:text-slate-400 hover:bg-olive-100 dark:hover:bg-slate-800 hover:text-olive-900 dark:hover:text-white transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin text-olive-700 dark:text-emerald-400" : ""}`} />
            </button>
          </div>

          {/* Quick Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsTimeModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 border border-emerald-700 px-3 py-2 sm:py-1.5 text-xs font-medium text-white hover:bg-emerald-500 dark:bg-emerald-600/20 dark:border-emerald-500/30 dark:text-emerald-300 dark:hover:bg-emerald-600/30 transition-colors shadow-sm whitespace-nowrap active:scale-95"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Log Time</span>
            </button>

            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-cyan-600 border border-cyan-700 px-3 py-2 sm:py-1.5 text-xs font-medium text-white hover:bg-cyan-500 dark:bg-cyan-600/20 dark:border-cyan-500/30 dark:text-cyan-300 dark:hover:bg-cyan-600/30 transition-colors shadow-sm whitespace-nowrap active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Task</span>
            </button>

            <button
              onClick={() => setIsHabitModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 border border-amber-700 px-3 py-2 sm:py-1.5 text-xs font-medium text-white hover:bg-amber-500 dark:bg-amber-600/20 dark:border-amber-500/30 dark:text-amber-300 dark:hover:bg-amber-600/30 transition-colors shadow-sm whitespace-nowrap active:scale-95"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>New Habit</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              title="Delete Account"
              aria-label="Delete Account"
              className="flex items-center justify-center rounded-xl bg-rose-600/10 border border-rose-500/30 px-2.5 py-2 sm:py-1.5 text-rose-600 hover:bg-rose-600/20 dark:bg-rose-500/15 dark:border-rose-500/35 dark:text-rose-400 dark:hover:bg-rose-500/25 transition-colors shadow-sm active:scale-95"
            >
              <AlertTriangle className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 1. Score Gauges & Modular Performance */}
        <ScoreGauges
          metrics={dailyData?.metrics || null}
          delta={dailyData?.delta || null}
          onOpenTimeLogger={() => setIsTimeModalOpen(true)}
        />

        {/* 2. Primary Custom Visualizations */}
        <div className="space-y-4 sm:space-y-6">
          {/* Visual 1: Habit Punchcard Matrix */}
          <HabitMatrix onHabitToggled={triggerGlobalRefresh} />

          {/* Visual 2: Stock-Style Momentum Trajectory Area Chart */}
          <StockMomentum refreshTrigger={refreshKey} />
        </div>

        {/* 3. Lower Row: Time Distribution & Today's Task Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <TodayTaskList
            tasks={tasks}
            onTaskUpdated={triggerGlobalRefresh}
            onOpenCreate={() => setIsTaskModalOpen(true)}
          />

          <TimeDistribution refreshTrigger={refreshKey} />
        </div>
      </main>

      <AppFooter />

      {/* Modals */}
      <TimeLoggerModal
        isOpen={isTimeModalOpen}
        onClose={() => setIsTimeModalOpen(false)}
        onLogged={triggerGlobalRefresh}
        initialDate={selectedDate}
      />

      <TaskCreateModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onCreated={triggerGlobalRefresh}
        defaultDate={selectedDate}
      />

      <HabitCreateModal
        isOpen={isHabitModalOpen}
        onClose={() => setIsHabitModalOpen(false)}
        onCreated={triggerGlobalRefresh}
      />

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={deleteAccount}
      />
    </div>
  );
};
