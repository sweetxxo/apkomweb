import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  GitBranch,
  LayoutList,
  RotateCcw,
} from 'lucide-react';
import { ContentItem, WorkflowNodeId } from './types/workflow';
import {
  createBlankContentItem,
  INITIAL_CONTENT_ITEMS,
} from './data/initialContent';
import { TEAM_MEMBERS } from './data/workflowConfig';
import { PipelineSidebar } from './components/PipelineSidebar';
import { StageWorkspace } from './components/StageWorkspace';
import { FlowchartMap } from './components/FlowchartMap';

const STORAGE_ITEMS_KEY = 'pr_content_planner_items_v1';
const STORAGE_ACTIVE_KEY = 'pr_content_planner_active_v1';

type ViewMode = 'workspace' | 'flowchart';

function loadInitialItems(): ContentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_ITEMS_KEY);
    if (!raw) return INITIAL_CONTENT_ITEMS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as ContentItem[];
    }
  } catch {
    // Fallback to initial data if localStorage is unavailable or corrupted
  }
  return INITIAL_CONTENT_ITEMS;
}

function loadInitialActiveId(items: ContentItem[]): string {
  try {
    const savedId = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (savedId && items.some((i) => i.id === savedId)) {
      return savedId;
    }
  } catch {
    // Ignore storage read error
  }
  return items[0]?.id ?? '';
}

export default function App() {
  const [items, setItems] = useState<ContentItem[]>(() => loadInitialItems());
  const [activeItemId, setActiveItemId] = useState<string>(() =>
    loadInitialActiveId(loadInitialItems())
  );
  const [viewMode, setViewMode] = useState<ViewMode>('workspace');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, activeItemId);
    } catch {
      // Ignore storage errors
    }
  }, [activeItemId]);

  const showNotice = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeItemId) ?? items[0],
    [items, activeItemId]
  );

  const handleUpdateItem = (updated: ContentItem) => {
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleTransitionNode = (
    targetNode: WorkflowNodeId,
    updated?: ContentItem
  ) => {
    const baseItem = updated ?? activeItem;
    if (!baseItem) return;

    const visitedNodes = baseItem.visitedNodes.includes(targetNode)
      ? baseItem.visitedNodes
      : [...baseItem.visitedNodes, targetNode];

    const nextItem: ContentItem = {
      ...baseItem,
      currentNode: targetNode,
      visitedNodes,
      updatedAt: new Date().toISOString(),
    };

    handleUpdateItem(nextItem);
  };

  const handleCreateBlankItem = () => {
    const newItem = createBlankContentItem();
    setItems((prev) => [newItem, ...prev]);
    setActiveItemId(newItem.id);
    setViewMode('workspace');
    showNotice('Rencana konten baru ditambahkan ke pipeline.');
  };

  const handleCreateFollowUpContent = (sourceItem: ContentItem) => {
    const newItem = createBlankContentItem({
      campaignName: sourceItem.campaignName,
      goals: sourceItem.campaign.goals,
      keyMessage: sourceItem.campaign.keyMessage,
      primaryKpi: sourceItem.campaign.primaryKpi,
      audienceSegment: sourceItem.audience.segment,
    });
    setItems((prev) => [newItem, ...prev]);
    setActiveItemId(newItem.id);
    setViewMode('workspace');
    showNotice(
      'Konten lanjutan dibuat dengan konteks kampanye dan dimulai dari Tahap 01.'
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter((item) => item.id !== id);
      if (activeItemId === id && filtered[0]) {
        setActiveItemId(filtered[0].id);
      }
      return filtered;
    });
    showNotice('Item konten dihapus dari daftar.');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      program: 'Program Kehumasan: Penjadwalan Konten Optimal',
      items,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `penjadwalan-konten-humas-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('Data pipeline berhasil diekspor sebagai berkas JSON.');
  };

  const handleConfirmReset = () => {
    setItems(INITIAL_CONTENT_ITEMS);
    setActiveItemId(INITIAL_CONTENT_ITEMS[0].id);
    setViewMode('workspace');
    setShowResetConfirm(false);
    showNotice('Data dikembalikan ke 3 contoh konten kehumasan awal.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              Penjadwalan Konten Optimal — PR &amp; Content Planner
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Alur Kerja Perencanaan, Produksi, Publikasi, hingga Evaluasi Konten Kehumasan
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* View Mode Switcher */}
            <div
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
              role="group"
              aria-label="Pilih mode tampilan"
            >
              <button
                type="button"
                onClick={() => setViewMode('workspace')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'workspace'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Workspace Tahapan</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('flowchart')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'flowchart'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Peta Alur Kerja</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ekspor JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 px-4 py-2.5 text-xs font-medium text-blue-900 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-blue-700 hover:underline ml-4"
            >
              Tutup
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <PipelineSidebar
              items={items}
              activeItemId={activeItem?.id ?? ''}
              onSelectItem={(id) => setActiveItemId(id)}
              onCreateItem={handleCreateBlankItem}
              onDeleteItem={handleDeleteItem}
              onJumpToStage={(nodeId) => {
                handleTransitionNode(nodeId);
                setViewMode('workspace');
              }}
            />
          </div>

          <div className="lg:col-span-8 xl:col-span-9 min-w-0">
            {activeItem && viewMode === 'workspace' && (
              <StageWorkspace
                item={activeItem}
                onUpdateItem={handleUpdateItem}
                onTransitionNode={handleTransitionNode}
                onCreateFollowUpContent={handleCreateFollowUpContent}
                onOpenFlowchart={() => setViewMode('flowchart')}
              />
            )}

            {activeItem && viewMode === 'flowchart' && (
              <FlowchartMap
                item={activeItem}
                onSelectStage={(nodeId) => {
                  handleTransitionNode(nodeId);
                  setViewMode('workspace');
                }}
                onBackToWorkspace={() => setViewMode('workspace')}
              />
            )}
          </div>
        </div>
      </main>

      {/* Subtle Team Credit Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <div>
            Program Kehumasan · Penjadwalan Konten Optimal
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-slate-600">Tim Penyusun:</span>
            {TEAM_MEMBERS.map((member, idx) => (
              <span key={member.nim} className="inline-flex items-center gap-1">
                <span>{member.name}</span>
                <span className="font-mono tabular-nums text-slate-400">
                  ({member.nim})
                </span>
                {idx < TEAM_MEMBERS.length - 1 && (
                  <span aria-hidden="true" className="text-slate-300 ml-1">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </footer>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <h2
              id="reset-dialog-title"
              className="text-base font-semibold text-slate-900"
            >
              Reset Data ke Contoh Awal?
            </h2>
            <p className="text-sm text-slate-600">
              Seluruh perubahan yang tersimpan di peramban akan digantikan dengan 3 contoh konten kehumasan bawaan. Anda dapat mengekspor data terlebih dahulu jika masih diperlukan.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
