import '@xyflow/react/dist/style.css';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
} from '@xyflow/react';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  LayoutGrid,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const PHASES = [
  {
    id: '0-12',
    label: '0–12h',
    offsetHours: 0,
    title: 'Foundation',
    edgeColor: '#3B5BDB',
    badgeClass: 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary',
    borderClass: 'border-royal-blue/60 dark:border-electric-blue/60',
    accentBg: 'bg-royal-blue',
  },
  {
    id: '12-24',
    label: '12–24h',
    offsetHours: 12,
    title: 'Core & Auth',
    edgeColor: '#D97706',
    badgeClass: 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-tertiary dark:text-dark-tertiary',
    borderClass: 'border-warm-amber/70 dark:border-warm-amber/60',
    accentBg: 'bg-warm-amber',
  },
  {
    id: '24-36',
    label: '24–36h',
    offsetHours: 24,
    title: 'Tests & Docker',
    edgeColor: '#E8594A',
    badgeClass: 'bg-light-coral-container dark:bg-dark-coral-container text-light-coral dark:text-dark-coral',
    borderClass: 'border-coral-accent/70 dark:border-coral-accent/60',
    accentBg: 'bg-coral-accent',
  },
  {
    id: '36-48',
    label: '36–48h',
    offsetHours: 36,
    title: 'CI/CD & Ship',
    edgeColor: '#7950F2',
    badgeClass: 'bg-light-violet-container dark:bg-dark-violet-container text-light-violet dark:text-dark-violet',
    borderClass: 'border-violet-accent/70 dark:border-violet-accent/60',
    accentBg: 'bg-violet-accent',
  },
];

function formatIcsDate(date) {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function formatDueDate(startDateStr, offsetHours) {
  const base = startDateStr ? new Date(`${startDateStr}T09:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return '';
  const due = new Date(base.getTime() + (offsetHours + 12) * 3600_000);
  return due.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function MilestoneNode({ data }) {
  const { task, phaseMeta, dueLabel, onToggle, onStartEdit, onDelete, canDelete } = data;
  const completed = Boolean(task.completed);

  return (
    <div
      className={`w-[258px] rounded-xl border-2 p-3.5 shadow-md transition-all backdrop-blur-md ${
        completed
          ? 'bg-light-verified-container/90 dark:bg-dark-verified-container/85 border-light-verified dark:border-dark-verified'
          : `bg-light-surface-container-lowest/95 dark:bg-dark-surface-container/95 ${phaseMeta.borderClass}`
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2.5 !h-2.5 !bg-light-primary dark:!bg-dark-primary !border-2 !border-white"
      />

      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className={`font-mono text-mono-sm px-2 py-0.5 rounded-full ${phaseMeta.badgeClass}`}>
          {phaseMeta.label} · {phaseMeta.title}
        </span>
        <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
          +{task.points} pts
        </span>
      </div>

      {dueLabel && (
        <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
          Due: {dueLabel}
        </p>
      )}

      <label className="flex items-start gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => onToggle(task.id, e.target.checked)}
          className="nodrag mt-0.5 w-4 h-4 rounded text-light-primary focus:ring-light-primary cursor-pointer shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p
            className={`font-title text-title-sm leading-snug ${
              completed
                ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                : 'text-light-on-surface dark:text-dark-on-surface'
            }`}
          >
            {task.title}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 line-clamp-2">
            {task.description}
          </p>
        </div>
      </label>

      <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
        <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <Clock className="w-3 h-3" aria-hidden="true" />
          {task.duration}
        </span>

        <div className="nodrag flex items-center gap-1">
          <button
            type="button"
            onClick={() => onStartEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="p-1 rounded-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete ${task.title}`}
              className="p-1 rounded-sm text-light-on-surface-variant hover:text-light-missing cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-coral-accent !border-2 !border-white"
      />
    </div>
  );
}

const nodeTypes = { milestone: MilestoneNode };

export function Roadmap({
  roadmap,
  liveScore,
  projectedScore,
  onUpdateTask,
  onEditTask,
  onAddTask,
  onDeleteTask,
}) {
  const [viewMode, setViewMode] = useState('graph');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [calendarSaved, setCalendarSaved] = useState(false);

  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPhase, setNewPhase] = useState('0-12');
  const [newDuration, setNewDuration] = useState('3h');
  const [newPoints, setNewPoints] = useState(4);

  const completedCount = roadmap.filter((t) => t.completed).length;
  const completionPct = roadmap.length > 0 ? Math.round((completedCount / roadmap.length) * 100) : 0;

  const startEdit = (task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDuration(task.duration);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (editingTask && editTitle.trim()) {
      onEditTask?.(editingTask.id, {
        title: editTitle.trim(),
        duration: editDuration.trim() || '3h',
      });
    }
    setEditingTask(null);
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const phaseMeta = PHASES.find((p) => p.id === newPhase);
    const sameOrPrev = roadmap.filter((t) => t.phase === newPhase);
    const prevPhaseIndex = Math.max(0, PHASES.findIndex((p) => p.id === newPhase) - 1);
    const prevPhaseTasks = roadmap.filter((t) => t.phase === PHASES[prevPhaseIndex].id);
    const parentCandidate = sameOrPrev[sameOrPrev.length - 1] || prevPhaseTasks[prevPhaseTasks.length - 1];

    onAddTask?.({
      id: `custom-${Date.now()}`,
      phase: newPhase,
      phaseLabel: `Hours ${phaseMeta?.label} · ${phaseMeta?.title}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom 48-hour milestone added to close JD requirements.',
      duration: newDuration.trim() || '3h',
      skillTag: 'Custom Goal',
      skillStatus: 'partial',
      points: Number(newPoints) || 4,
      dependsOn: parentCandidate ? [parentCandidate.id] : [],
      completed: false,
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  const handleDownloadIcs = () => {
    const base = startDate ? new Date(`${startDate}T09:00:00`) : new Date();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ProofLens//48-Hour Roadmap//EN',
      'CALSCALE:GREGORIAN',
    ];

    roadmap.forEach((task, idx) => {
      const phaseMeta = PHASES.find((p) => p.id === task.phase) || PHASES[0];
      const eventStart = new Date(base.getTime() + (phaseMeta.offsetHours + idx * 1.5) * 3600_000);
      const eventEnd = new Date(eventStart.getTime() + 2 * 3600_000);

      lines.push(
        'BEGIN:VEVENT',
        `UID:prooflens-${task.id}@prooflens.app`,
        `DTSTAMP:${formatIcsDate(new Date())}`,
        `DTSTART:${formatIcsDate(eventStart)}`,
        `DTEND:${formatIcsDate(eventEnd)}`,
        `SUMMARY:ProofLens (${phaseMeta.label}): ${task.title.replace(/[\r\n]+/g, ' ')}`,
        `DESCRIPTION:${task.description.replace(/[\r\n]+/g, ' ')} (+${task.points} Proof Score pts)`,
        'BEGIN:VALARM',
        'TRIGGER:-PT15M',
        'ACTION:DISPLAY',
        'DESCRIPTION:ProofLens 48-Hour Roadmap Milestone Reminder',
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prooflens-48h-roadmap-reminders.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setCalendarSaved(true);
    setTimeout(() => setCalendarSaved(false), 2400);
  };

  const { nodes, edges } = useMemo(() => {
    const phaseRows = new Map(PHASES.map((p) => [p.id, 0]));
    const generatedNodes = [];
    const generatedEdges = [];

    roadmap.forEach((task) => {
      const phaseId = PHASES.some((p) => p.id === task.phase) ? task.phase : '0-12';
      const phaseIndex = PHASES.findIndex((p) => p.id === phaseId);
      const phaseMeta = PHASES[phaseIndex] || PHASES[0];
      const rowIndex = phaseRows.get(phaseId) || 0;
      phaseRows.set(phaseId, rowIndex + 1);

      generatedNodes.push({
        id: task.id,
        type: 'milestone',
        position: { x: phaseIndex * 310 + 24, y: rowIndex * 215 + 24 },
        data: {
          task,
          phaseMeta,
          dueLabel: formatDueDate(startDate, phaseMeta.offsetHours),
          onToggle: onUpdateTask,
          onStartEdit: startEdit,
          onDelete: onDeleteTask,
          canDelete: roadmap.length > 1,
        },
      });

      const deps = Array.isArray(task.dependsOn) ? task.dependsOn : [];
      deps.forEach((sourceId) => {
        if (roadmap.some((t) => t.id === sourceId)) {
          generatedEdges.push({
            id: `edge-${sourceId}-${task.id}`,
            source: sourceId,
            target: task.id,
            animated: !task.completed,
            type: 'smoothstep',
            style: { stroke: task.completed ? '#087F5B' : phaseMeta.edgeColor, strokeWidth: 2.2 },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: task.completed ? '#087F5B' : phaseMeta.edgeColor,
            },
          });
        }
      });
    });

    return { nodes: generatedNodes, edges: generatedEdges };
  }, [roadmap, startDate, onUpdateTask, onDeleteTask]);

  return (
    <section
      aria-labelledby="roadmap-heading"
      className="prooflens-card bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 backdrop-blur-md p-6 sm:p-8 flex flex-col gap-5"
    >
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="roadmap-heading" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              48-Hour Dependency Roadmap
            </h2>
            <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-light-primary/12 dark:bg-dark-primary/18 text-light-primary dark:text-dark-primary">
              {completedCount}/{roadmap.length} milestones ({completionPct}%)
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Interactive dependency graph with scheduled deadlines and 1-click Calendar reminders (`.ics`).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Start Date Picker + .ics Calendar Reminder Export */}
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-label-sm">
            <span>Start:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent font-mono text-mono-sm focus:outline-none cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={handleDownloadIcs}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container border border-warm-amber/40 font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer"
          >
            {calendarSaved ? <Check className="w-4 h-4" aria-hidden="true" /> : <CalendarPlus className="w-4 h-4" aria-hidden="true" />}
            <span>{calendarSaved ? 'Saved .ics!' : 'Calendar (.ics)'}</span>
          </button>

          <div className="inline-flex items-center p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant gap-1">
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-md cursor-pointer transition-colors ${
                viewMode === 'graph'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span>React Flow Graph</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-md cursor-pointer transition-colors ${
                viewMode === 'list'
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <ListChecks className="w-4 h-4" aria-hidden="true" />
              <span>Checklist</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md shadow-xs hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>

          <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <span className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Now
              </span>
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {liveScore}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
            <div>
              <span className="block font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                48h Goal
              </span>
              <span className="font-headline text-title-md text-light-secondary dark:text-dark-secondary tabular-nums">
                {projectedScore}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Color Phase Legend with Due Times */}
      <div className="flex flex-wrap items-center gap-2.5">
        {PHASES.map((phase) => (
          <span
            key={phase.id}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-sm ${phase.badgeClass}`}
          >
            <span className={`w-2 h-2 rounded-full ${phase.accentBg}`} />
            <span>
              {phase.label} · {phase.title} ({formatDueDate(startDate, phase.offsetHours)})
            </span>
          </span>
        ))}
      </div>

      {/* Inline Edit Panel */}
      {editingTask && (
        <form
          onSubmit={saveEdit}
          className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-primary p-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1 flex flex-col gap-1">
            <label className="font-label text-label-sm">Edit Milestone Title</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface dark:bg-dark-surface-container text-body-sm"
            />
          </div>
          <div className="sm:w-28 flex flex-col gap-1">
            <label className="font-label text-label-sm">Duration</label>
            <input
              type="text"
              value={editDuration}
              onChange={(e) => setEditDuration(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface dark:bg-dark-surface-container text-body-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="min-h-[40px] px-4 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Save
            </button>
            <button
              type="button"
              onClick={() => setEditingTask(null)}
              className="min-h-[40px] px-3 py-1.5 rounded-md border border-light-outline-variant font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Add Custom Milestone Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateTask}
          className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-primary/40 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-4 flex flex-col gap-1">
            <label className="font-label text-label-md">Milestone Title</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Add Redis rate-limiter middleware"
              className="min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </div>
          <div className="sm:col-span-3 flex flex-col gap-1">
            <label className="font-label text-label-md">Phase (Hours)</label>
            <select
              value={newPhase}
              onChange={(e) => setNewPhase(e.target.value)}
              className="min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            >
              {PHASES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} · {p.title}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 flex flex-col gap-1">
            <label className="font-label text-label-md">Duration</label>
            <input
              type="text"
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
              placeholder="3h"
              className="min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </div>
          <div className="sm:col-span-1 flex flex-col gap-1">
            <label className="font-label text-label-md">Pts</label>
            <input
              type="number"
              min={1}
              max={15}
              value={newPoints}
              onChange={(e) => setNewPoints(e.target.value)}
              className="min-h-[42px] px-2.5 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </div>
          <div className="sm:col-span-2 flex gap-2">
            <button
              type="submit"
              className="flex-1 min-h-[42px] px-3 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[42px] px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer"
              aria-label="Cancel adding task"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="sm:col-span-12">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Optional concrete implementation step..."
              className="w-full min-h-[40px] px-3 py-1.5 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </div>
        </form>
      )}

      {/* Overall 48h Timeline Progress Rail */}
      <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
        <div
          style={{ width: `${completionPct}%` }}
          className="h-full rounded-full bg-gradient-to-r from-royal-blue via-coral-accent to-teal-accent transition-all duration-progress-fill ease-progress-fill"
        />
      </div>

      {/* VIEW 1: COLOURFUL REACT FLOW DEPENDENCY GRAPH */}
      {viewMode === 'graph' ? (
        <div className="flex flex-col gap-2">
          <p className="sm:hidden font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Pinch or drag to explore the graph, or switch to Checklist for quick mobile tapping.
          </p>
          <div className="w-full h-[380px] sm:h-[520px] rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-lowest/80">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              minZoom={0.35}
              maxZoom={1.5}
              proOptions={{ hideAttribution: true }}
            >
              <Background gap={22} size={1.2} />
              <Controls showInteractive={false} />
              <MiniMap
                className="!hidden sm:!block"
                nodeColor={(n) => n.data?.phaseMeta?.edgeColor || '#3B5BDB'}
                maskColor="rgba(15, 23, 42, 0.12)"
              />
            </ReactFlow>
          </div>
        </div>
      ) : (
        /* VIEW 2: RESPONSIVE CHECKLIST VIEW */
        <div className="flex flex-col gap-3">
          {roadmap.map((task) => {
            const phaseMeta = PHASES.find((p) => p.id === task.phase) || PHASES[0];
            const dueLabel = formatDueDate(startDate, phaseMeta.offsetHours);
            return (
              <div
                key={task.id}
                className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
                  task.completed
                    ? 'bg-light-verified-container/35 dark:bg-dark-verified-container/25 border-light-verified/40'
                    : `bg-light-surface-container-lowest dark:bg-dark-surface-container-high ${phaseMeta.borderClass}`
                }`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(task.completed)}
                  onChange={(e) => onUpdateTask(task.id, e.target.checked)}
                  className="mt-1 w-5 h-5 rounded text-light-primary focus:ring-light-primary cursor-pointer shrink-0"
                />
                <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`inline-block font-mono text-mono-sm px-2 py-0.5 rounded-full ${phaseMeta.badgeClass}`}>
                        {task.phaseLabel || `${phaseMeta.label} · ${phaseMeta.title}`}
                      </span>
                      {dueLabel && (
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Due: {dueLabel}
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-title text-title-md block ${
                        task.completed
                          ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {task.description}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container font-label text-label-md">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{task.duration}</span>
                    </span>
                    <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                      +{task.points} pts
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(task)}
                      aria-label={`Edit ${task.title}`}
                      className="p-1.5 rounded-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
