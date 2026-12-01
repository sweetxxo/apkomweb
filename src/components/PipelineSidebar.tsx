import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { ContentItem, WorkflowNodeId } from '../types/workflow';
import {
  getCanonicalStageIndex,
  getTotalRevisions,
  isRevisionNode,
  NODE_LABELS,
  PRIMARY_STAGES,
} from '../data/workflowConfig';

interface PipelineSidebarProps {
  items: ContentItem[];
  activeItemId: string;
  onSelectItem: (id: string) => void;
  onCreateItem: () => void;
  onDeleteItem: (id: string) => void;
  onJumpToStage: (nodeId: WorkflowNodeId) => void;
}

type StatusFilter = 'semua' | 'aktif' | 'revisi' | 'selesai';

export const PipelineSidebar: React.FC<PipelineSidebarProps> = ({
  items,
  activeItemId,
  onSelectItem,
  onCreateItem,
  onDeleteItem,
  onJumpToStage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua');

  const activeItem = useMemo(
    () => items.find((i) => i.id === activeItemId) ?? items[0],
    [items, activeItemId]
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.campaignName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.contentAnalysis.platform
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (statusFilter === 'selesai') return item.currentNode === 'selesai';
      if (statusFilter === 'revisi') return isRevisionNode(item.currentNode);
      if (statusFilter === 'aktif')
        return item.currentNode !== 'selesai' && !isRevisionNode(item.currentNode);

      return true;
    });
  }, [items, searchQuery, statusFilter]);

  const activeStageIndex = activeItem
    ? getCanonicalStageIndex(activeItem.currentNode)
    : 0;
  const totalRevisions = activeItem ? getTotalRevisions(activeItem) : 0;

  return (
    <aside className="space-y-6">
      {/* Pipeline Item Switcher */}
      <section className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Pipeline Konten Kehumasan
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {items.length} rencana konten tersimpan
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateItem}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Konten Baru</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, kampanye, platform..."
            aria-label="Cari konten kehumasan"
            className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
          />
        </div>

        {/* Segmented Filter */}
        <div
          className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg mb-3"
          role="tablist"
          aria-label="Filter status konten"
        >
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'aktif', label: 'Aktif' },
              { id: 'revisi', label: 'Revisi' },
              { id: 'selesai', label: 'Selesai' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Items List */}
        {filteredItems.length === 0 ? (
          <div className="py-6 px-3 text-center border border-dashed border-slate-200 rounded-lg">
            <p className="text-xs text-slate-500">
              Tidak ada item konten yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('semua');
              }}
              className="mt-2 text-xs font-medium text-blue-700 hover:underline"
            >
              Tampilkan Semua Konten
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto -mx-1 px-1">
            {filteredItems.map((item) => {
              const isSelected = item.id === activeItem?.id;
              const revTotal = getTotalRevisions(item);
              const inRevision = isRevisionNode(item.currentNode);
              const isDone = item.currentNode === 'selesai';

              return (
                <li key={item.id} className="py-1.5 first:pt-0 last:pb-0">
                  <div
                    className={`group flex items-start justify-between gap-2 rounded-lg p-2.5 transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70 ring-1 ring-blue-200'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      className="flex-1 text-left min-w-0 focus-visible:outline-2 focus-visible:outline-blue-700 rounded"
                    >
                      <div className="text-xs text-slate-500 truncate mb-0.5">
                        {item.campaignName}
                      </div>
                      <div
                        className={`text-sm font-medium leading-snug line-clamp-2 ${
                          isSelected ? 'text-blue-950' : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500">
                        <span>{item.contentAnalysis.platform}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isDone
                              ? 'text-emerald-700 font-medium'
                              : inRevision
                                ? 'text-amber-700 font-medium'
                                : 'text-blue-700 font-medium'
                          }
                        >
                          {NODE_LABELS[item.currentNode]}
                        </span>
                        {revTotal > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-amber-700">
                              {revTotal}x revisi
                            </span>
                          </>
                        )}
                      </div>
                    </button>

                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        title="Hapus konten ini"
                        aria-label={`Hapus ${item.title}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md opacity-70 group-hover:opacity-100 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Step-by-Step Workflow Stepper for Active Item */}
      {activeItem && (
        <section className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Tahapan Alur Kerja
              </h3>
              <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                {activeItem.currentNode === 'selesai'
                  ? '9 / 9 tahap selesai'
                  : `Tahap ${Math.min(activeStageIndex + 1, 9)} dari 9`}
                {totalRevisions > 0 && ` · Total ${totalRevisions}x revisi`}
              </p>
            </div>
          </div>

          <ol className="space-y-1">
            {PRIMARY_STAGES.map((stage, idx) => {
              const isCurrentStage =
                activeItem.currentNode === stage.id ||
                (stage.id === 'outline_konten' &&
                  activeItem.currentNode === 'revisi_outline') ||
                (stage.id === 'produksi_konten' &&
                  activeItem.currentNode === 'revisi_produksi') ||
                (stage.id === 'evaluasi_engagement' &&
                  activeItem.currentNode === 'revisi_engagement');

              const isStageRevisionActive =
                (stage.id === 'outline_konten' &&
                  activeItem.currentNode === 'revisi_outline') ||
                (stage.id === 'produksi_konten' &&
                  activeItem.currentNode === 'revisi_produksi') ||
                (stage.id === 'evaluasi_engagement' &&
                  activeItem.currentNode === 'revisi_engagement');

              const isDone =
                !isCurrentStage &&
                activeStageIndex > idx &&
                activeItem.visitedNodes.includes(stage.id);

              let stageRevCount = 0;
              if (stage.id === 'outline_konten')
                stageRevCount = activeItem.outline.revisionCount;
              if (stage.id === 'produksi_konten')
                stageRevCount = activeItem.production.revisionCount;
              if (stage.id === 'evaluasi_engagement')
                stageRevCount = activeItem.engagement.revisionCount;

              return (
                <li key={stage.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToStage(stage.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                      isStageRevisionActive
                        ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-300'
                        : isCurrentStage
                          ? 'bg-blue-50 text-blue-950 ring-1 ring-blue-200'
                          : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-mono tabular-nums shrink-0 ${
                          isStageRevisionActive
                            ? 'bg-amber-600 text-white font-semibold'
                            : isCurrentStage
                              ? 'bg-blue-700 text-white font-semibold'
                              : isDone
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          stage.stepNumber
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">
                          {stage.shortTitle}
                        </div>
                        {isStageRevisionActive && (
                          <div className="text-[11px] text-amber-700 flex items-center gap-1">
                            <RotateCcw className="w-3 h-3" aria-hidden="true" />
                            <span>Sedang dalam revisi</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {stageRevCount > 0 && (
                      <span className="text-[11px] font-mono tabular-nums text-amber-700 shrink-0">
                        {stageRevCount}x rev
                      </span>
                    )}
                  </button>
                </li>
              );
            })}

            {/* Final Selesai Node */}
            <li>
              <button
                type="button"
                onClick={() => onJumpToStage('selesai')}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                  activeItem.currentNode === 'selesai'
                    ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300'
                    : 'hover:bg-slate-50 text-slate-500'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] shrink-0 ${
                    activeItem.currentNode === 'selesai'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium">Selesai</span>
              </button>
            </li>
          </ol>
        </section>
      )}
    </aside>
  );
};
