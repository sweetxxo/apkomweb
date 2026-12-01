import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CornerUpLeft,
  GitBranch,
  History,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ContentItem, WorkflowNodeId } from '../types/workflow';
import {
  CAMPAIGN_GOAL_OPTIONS,
  CONTENT_FORMAT_OPTIONS,
  getTotalRevisions,
  NODE_LABELS,
  PLATFORM_OPTIONS,
} from '../data/workflowConfig';

interface StageWorkspaceProps {
  item: ContentItem;
  onUpdateItem: (updated: ContentItem) => void;
  onTransitionNode: (targetNode: WorkflowNodeId, updated?: ContentItem) => void;
  onCreateFollowUpContent: (sourceItem: ContentItem) => void;
  onOpenFlowchart: () => void;
}

export const StageWorkspace: React.FC<StageWorkspaceProps> = ({
  item,
  onUpdateItem,
  onTransitionNode,
  onCreateFollowUpContent,
  onOpenFlowchart,
}) => {
  const [newChecklistLabel, setNewChecklistLabel] = useState('');
  const [revisionInput, setRevisionInput] = useState('');

  const touchItem = (partial: Partial<ContentItem>): ContentItem => ({
    ...item,
    ...partial,
    updatedAt: new Date().toISOString(),
  });

  const handleFieldChange = (partial: Partial<ContentItem>) => {
    onUpdateItem(touchItem(partial));
  };

  // Toggle multi-select campaign goals
  const toggleGoal = (goal: string) => {
    const exists = item.campaign.goals.includes(goal);
    const nextGoals = exists
      ? item.campaign.goals.filter((g) => g !== goal)
      : [...item.campaign.goals, goal];
    handleFieldChange({
      campaign: { ...item.campaign, goals: nextGoals },
    });
  };

  // Checklist helpers
  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newChecklistLabel.trim();
    if (!trimmed) return;
    handleFieldChange({
      schedule: {
        ...item.schedule,
        checklist: [
          ...item.schedule.checklist,
          { id: `chk-${Date.now()}`, label: trimmed, done: false },
        ],
      },
    });
    setNewChecklistLabel('');
  };

  const toggleChecklistItem = (id: string) => {
    handleFieldChange({
      schedule: {
        ...item.schedule,
        checklist: item.schedule.checklist.map((c) =>
          c.id === id ? { ...c, done: !c.done } : c
        ),
      },
    });
  };

  const removeChecklistItem = (id: string) => {
    handleFieldChange({
      schedule: {
        ...item.schedule,
        checklist: item.schedule.checklist.filter((c) => c.id !== id),
      },
    });
  };

  // Decision Handlers
  const triggerOutlineRevision = () => {
    const note =
      revisionInput.trim() ||
      item.outline.pendingRevisionNote.trim() ||
      'Perlu penyesuaian hook, struktur poin utama, atau CTA pada outline.';
    const nextRevisionCount = item.outline.revisionCount + 1;
    const updated = touchItem({
      outline: {
        ...item.outline,
        needsRevision: 'ya',
        pendingRevisionNote: note,
        revisionCount: nextRevisionCount,
      },
      revisionHistory: [
        {
          id: `rev-${Date.now()}`,
          stage: 'outline',
          stageLabel: 'Revisi Outline',
          note,
          timestamp: new Date().toISOString(),
        },
        ...item.revisionHistory,
      ],
    });
    setRevisionInput('');
    onTransitionNode('revisi_outline', updated);
  };

  const completeOutlineRevision = () => {
    const updated = touchItem({
      outline: {
        ...item.outline,
        needsRevision: 'belum',
        pendingRevisionNote: '',
      },
    });
    onTransitionNode('outline_konten', updated);
  };

  const approveOutlineProceed = () => {
    const updated = touchItem({
      outline: {
        ...item.outline,
        needsRevision: 'tidak',
      },
    });
    onTransitionNode('jadwal_take', updated);
  };

  const triggerProductionRevision = () => {
    const note =
      revisionInput.trim() ||
      item.production.pendingRevisionNote.trim() ||
      'Kualitas hasil produksi belum layak tayang; perlu perbaikan visual/audio/naskah.';
    const updated = touchItem({
      production: {
        ...item.production,
        feasibility: 'tidak_layak',
        pendingRevisionNote: note,
        revisionCount: item.production.revisionCount + 1,
      },
      revisionHistory: [
        {
          id: `rev-${Date.now()}`,
          stage: 'produksi',
          stageLabel: 'Revisi Produksi',
          note,
          timestamp: new Date().toISOString(),
        },
        ...item.revisionHistory,
      ],
    });
    setRevisionInput('');
    onTransitionNode('revisi_produksi', updated);
  };

  const completeProductionRevision = () => {
    const updated = touchItem({
      production: {
        ...item.production,
        feasibility: 'belum',
        pendingRevisionNote: '',
        status: 'Editing',
      },
    });
    onTransitionNode('produksi_konten', updated);
  };

  const approveProductionProceed = () => {
    const updated = touchItem({
      production: {
        ...item.production,
        feasibility: 'layak',
      },
    });
    onTransitionNode('publikasi_konten', updated);
  };

  const triggerEngagementRevision = () => {
    const note =
      revisionInput.trim() ||
      item.engagement.pendingRevisionNote.trim() ||
      'Respon publik di bawah target; perlu pengemasan ulang angle/visual di tahap produksi.';
    const updated = touchItem({
      engagement: {
        ...item.engagement,
        isGoodResponse: 'tidak',
        pendingRevisionNote: note,
        revisionCount: item.engagement.revisionCount + 1,
      },
      revisionHistory: [
        {
          id: `rev-${Date.now()}`,
          stage: 'engagement',
          stageLabel: 'Revisi Optimasi (Engagement)',
          note,
          timestamp: new Date().toISOString(),
        },
        ...item.revisionHistory,
      ],
    });
    setRevisionInput('');
    onTransitionNode('revisi_engagement', updated);
  };

  const loopEngagementToProduction = () => {
    const updated = touchItem({
      production: {
        ...item.production,
        status: 'Editing',
        feasibility: 'belum',
        notes: item.engagement.pendingRevisionNote
          ? `[Optimasi Pasca-Publikasi] ${item.engagement.pendingRevisionNote}\n\n${item.production.notes}`.trim()
          : item.production.notes,
      },
      engagement: {
        ...item.engagement,
        isGoodResponse: 'belum',
        pendingRevisionNote: '',
      },
    });
    onTransitionNode('produksi_konten', updated);
  };

  const approveEngagementProceed = () => {
    const updated = touchItem({
      engagement: {
        ...item.engagement,
        isGoodResponse: 'ya',
      },
    });
    onTransitionNode('evaluasi_laporan', updated);
  };

  const completeWorkflowSelesai = () => {
    const updated = touchItem({
      evaluation: {
        ...item.evaluation,
        continueNextContent: 'tidak',
        completedAt: new Date().toISOString(),
      },
    });
    onTransitionNode('selesai', updated);
  };

  const totalInteractions =
    item.engagement.likes +
    item.engagement.comments +
    item.engagement.shares +
    item.engagement.saves;
  const engagementRate =
    item.engagement.reach > 0
      ? ((totalInteractions / item.engagement.reach) * 100).toFixed(2)
      : '0.00';

  const totalRevs = getTotalRevisions(item);

  return (
    <div className="space-y-6">
      {/* Editable Context Bar for Active Content Item */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">
                Tahap Aktif: {NODE_LABELS[item.currentNode]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.contentAnalysis.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{item.contentAnalysis.format}</span>
              {totalRevs > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-amber-700">
                    {totalRevs}x revisi tercatat
                  </span>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="content-title"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Judul Rencana Konten
                </label>
                <input
                  id="content-title"
                  type="text"
                  value={item.title}
                  onChange={(e) => handleFieldChange({ title: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label
                  htmlFor="campaign-name"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Nama Program / Kampanye
                </label>
                <input
                  id="campaign-name"
                  type="text"
                  value={item.campaignName}
                  onChange={(e) =>
                    handleFieldChange({ campaignName: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2 lg:pt-5">
            <button
              type="button"
              onClick={onOpenFlowchart}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <GitBranch className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Lihat Peta Alur</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Active Stage Workspace */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        {/* STAGE 1: RISET & ANALISIS AUDIENS */}
        {item.currentNode === 'riset_audiens' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                Tahap 01 dari 09
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Riset &amp; Analisis Audiens
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Identifikasi segmen publik sasaran, karakteristik demografis, kendala utama (pain points), dan temuan riset lapangan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Segmen Target Audiens
                </label>
                <input
                  type="text"
                  value={item.audience.segment}
                  onChange={(e) =>
                    handleFieldChange({
                      audience: { ...item.audience, segment: e.target.value },
                    })
                  }
                  placeholder="Contoh: Mahasiswa, Jurnalis Ekonomi, Komunitas Lokal"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Demografi &amp; Profil Perilaku
                </label>
                <input
                  type="text"
                  value={item.audience.demographics}
                  onChange={(e) =>
                    handleFieldChange({
                      audience: { ...item.audience, demographics: e.target.value },
                    })
                  }
                  placeholder="Usia, lokasi, kebiasaan konsumsi media..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Pain Points / Permasalahan Audiens
              </label>
              <textarea
                rows={3}
                value={item.audience.painPoints}
                onChange={(e) =>
                  handleFieldChange({
                    audience: { ...item.audience, painPoints: e.target.value },
                  })
                }
                placeholder="Apa pertanyaan, keraguan, atau hambatan utama yang dirasakan audiens?"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Insight Utama Riset Audiens
              </label>
              <textarea
                rows={3}
                value={item.audience.insights}
                onChange={(e) =>
                  handleFieldChange({
                    audience: { ...item.audience, insights: e.target.value },
                  })
                }
                placeholder="Temuan kunci yang memengaruhi cara penyampaian pesan kehumasan..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => onTransitionNode('tujuan_kampanye')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <span>Lanjut ke Tujuan Kampanye</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: TENTUKAN TUJUAN KAMPANYE */}
        {item.currentNode === 'tujuan_kampanye' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                Tahap 02 dari 09
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Tentukan Tujuan Kampanye
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Pilih sasaran strategis kehumasan, rumuskan pesan kunci (key message), dan tetapkan indikator capaian.
              </p>
            </div>

            <div>
              <div className="block text-xs font-medium text-slate-700 mb-2">
                Tujuan Kampanye Kehumasan (Pilih satu atau lebih)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {CAMPAIGN_GOAL_OPTIONS.map((goal) => {
                  const active = item.campaign.goals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm rounded-lg border text-left transition-colors ${
                        active
                          ? 'bg-blue-50 border-blue-700 text-blue-950 font-medium'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span>{goal}</span>
                      {active && (
                        <Check
                          className="w-4 h-4 text-blue-700 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Pesan Kunci (Key Message)
              </label>
              <textarea
                rows={3}
                value={item.campaign.keyMessage}
                onChange={(e) =>
                  handleFieldChange({
                    campaign: { ...item.campaign, keyMessage: e.target.value },
                  })
                }
                placeholder="Satu pernyataan inti yang wajib diingat oleh publik setelah melihat konten..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Target KPI Utama
              </label>
              <input
                type="text"
                value={item.campaign.primaryKpi}
                onChange={(e) =>
                  handleFieldChange({
                    campaign: { ...item.campaign, primaryKpi: e.target.value },
                  })
                }
                placeholder="Contoh: Reach 25.000+, Engagement Rate >= 4%, 10 kutipan media"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onTransitionNode('riset_audiens')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Riset Audiens</span>
              </button>
              <button
                type="button"
                onClick={() => onTransitionNode('analisis_konten')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <span>Lanjut ke Analisis Content</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: ANALISIS CONTENT */}
        {item.currentNode === 'analisis_konten' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                Tahap 03 dari 09
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Analisis Content
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Tentukan sudut pandang penceritaan (angle), format media, platform distribusi, serta pemetaan tren &amp; pembanding.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Angle / Sudut Pandang Konten
              </label>
              <input
                type="text"
                value={item.contentAnalysis.angle}
                onChange={(e) =>
                  handleFieldChange({
                    contentAnalysis: {
                      ...item.contentAnalysis,
                      angle: e.target.value,
                    },
                  })
                }
                placeholder="Contoh: Tutorial 30 detik berbasis lokasi nyata / Kisah penerima manfaat"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Format Konten
                </label>
                <select
                  value={item.contentAnalysis.format}
                  onChange={(e) =>
                    handleFieldChange({
                      contentAnalysis: {
                        ...item.contentAnalysis,
                        format: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                >
                  {CONTENT_FORMAT_OPTIONS.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Platform Utama
                </label>
                <select
                  value={item.contentAnalysis.platform}
                  onChange={(e) =>
                    handleFieldChange({
                      contentAnalysis: {
                        ...item.contentAnalysis,
                        platform: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                >
                  {PLATFORM_OPTIONS.map((plat) => (
                    <option key={plat} value={plat}>
                      {plat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Catatan Tren &amp; Benchmark Kompetitor
              </label>
              <textarea
                rows={3}
                value={item.contentAnalysis.trendNotes}
                onChange={(e) =>
                  handleFieldChange({
                    contentAnalysis: {
                      ...item.contentAnalysis,
                      trendNotes: e.target.value,
                    },
                  })
                }
                placeholder="Format apa yang sedang memiliki retensi tinggi dan bagaimana diferensiasi pesan kita?"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onTransitionNode('tujuan_kampanye')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali</span>
              </button>
              <button
                type="button"
                onClick={() => onTransitionNode('outline_konten')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <span>Lanjut ke Outline Content</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4: OUTLINE CONTENT */}
        {item.currentNode === 'outline_konten' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                  Tahap 04 dari 09
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Outline Content
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Susun kerangka naskah (hook, poin utama, CTA), lalu tentukan apakah outline memerlukan revisi.
                </p>
              </div>
              {item.outline.revisionCount > 0 && (
                <div className="text-xs font-mono tabular-nums text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                  Revisi Outline: {item.outline.revisionCount}x
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Hook / Kalimat Pembuka (3 Detik Pertama)
              </label>
              <textarea
                rows={2}
                value={item.outline.hook}
                onChange={(e) =>
                  handleFieldChange({
                    outline: { ...item.outline, hook: e.target.value },
                  })
                }
                placeholder="Kalimat atau visual pembuka yang langsung menarik perhatian audiens..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Poin-Poin Utama Konten
              </label>
              <textarea
                rows={4}
                value={item.outline.keyPoints}
                onChange={(e) =>
                  handleFieldChange({
                    outline: { ...item.outline, keyPoints: e.target.value },
                  })
                }
                placeholder="Jabarkan alur isi pesan secara berurutan..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Call-to-Action (CTA)
              </label>
              <input
                type="text"
                value={item.outline.cta}
                onChange={(e) =>
                  handleFieldChange({
                    outline: { ...item.outline, cta: e.target.value },
                  })
                }
                placeholder="Ajakan tindakan konkret setelah audiens menyimak konten..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            {/* Decision Block: Apakah Perlu Revisi? */}
            <div className="pt-5 border-t border-slate-200">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Titik Keputusan Alur Kerja
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Apakah Perlu Revisi Outline?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Pilih &ldquo;Ya&rdquo; untuk masuk ke tahap Revisi Outline dan mencatat perbaikan, atau &ldquo;Tidak&rdquo; untuk menjadwalkan pengambilan konten.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Catatan Revisi (opsional jika memilih Ya)
                  </label>
                  <input
                    type="text"
                    value={revisionInput}
                    onChange={(e) => setRevisionInput(e.target.value)}
                    placeholder="Contoh: Pertajam kalimat hook dan sesuaikan data statistik..."
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onTransitionNode('analisis_konten')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembali ke Analisis</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={triggerOutlineRevision}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Ya, Revisi Outline</span>
                    </button>
                    <button
                      type="button"
                      onClick={approveOutlineProceed}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
                    >
                      <span>Tidak, Jadwalkan Take Konten</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REVISION BRANCH: REVISI OUTLINE */}
        {item.currentNode === 'revisi_outline' && (
          <div className="space-y-5">
            <div className="border-b border-amber-200 bg-amber-50/70 -mx-6 -mt-6 px-6 py-5 rounded-t-xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
                    <AlertCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Cabang Revisi Aktif · Revisi ke-{item.outline.revisionCount}</span>
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    Revisi Outline
                  </h2>
                  <p className="text-sm text-slate-700 mt-1">
                    Perbarui catatan perbaikan dan langsung sempurnakan outline sebelum kembali ke Tahap 04.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="text-xs font-medium text-slate-600 mb-1">
                Instruksi Revisi Terbaru
              </div>
              <textarea
                rows={2}
                value={item.outline.pendingRevisionNote}
                onChange={(e) =>
                  handleFieldChange({
                    outline: {
                      ...item.outline,
                      pendingRevisionNote: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Perbaiki Hook / Pembuka
                </label>
                <textarea
                  rows={2}
                  value={item.outline.hook}
                  onChange={(e) =>
                    handleFieldChange({
                      outline: { ...item.outline, hook: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Perbaiki Poin-Poin Utama
                </label>
                <textarea
                  rows={4}
                  value={item.outline.keyPoints}
                  onChange={(e) =>
                    handleFieldChange({
                      outline: { ...item.outline, keyPoints: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Perbaiki Call-to-Action (CTA)
                </label>
                <input
                  type="text"
                  value={item.outline.cta}
                  onChange={(e) =>
                    handleFieldChange({
                      outline: { ...item.outline, cta: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={completeOutlineRevision}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <CornerUpLeft className="w-4 h-4" aria-hidden="true" />
                <span>Selesai Revisi &amp; Kembali ke Outline Content</span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 5: PENENTUAN JADWAL TAKE KONTEN */}
        {item.currentNode === 'jadwal_take' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                Tahap 05 dari 09
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Penentuan Jadwal Take Konten
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Tetapkan jadwal pengambilan gambar/rekaman, lokasi, penanggung jawab (PIC), dan daftar persiapan produksi.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Tanggal Take
                </label>
                <input
                  type="date"
                  value={item.schedule.takeDate}
                  onChange={(e) =>
                    handleFieldChange({
                      schedule: { ...item.schedule, takeDate: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Waktu Take
                </label>
                <input
                  type="time"
                  value={item.schedule.takeTime}
                  onChange={(e) =>
                    handleFieldChange({
                      schedule: { ...item.schedule, takeTime: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Lokasi / Studio
                </label>
                <input
                  type="text"
                  value={item.schedule.location}
                  onChange={(e) =>
                    handleFieldChange({
                      schedule: { ...item.schedule, location: e.target.value },
                    })
                  }
                  placeholder="Lokasi pengambilan gambar atau ruang desain..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  PIC / Penanggung Jawab
                </label>
                <input
                  type="text"
                  value={item.schedule.pic}
                  onChange={(e) =>
                    handleFieldChange({
                      schedule: { ...item.schedule, pic: e.target.value },
                    })
                  }
                  placeholder="Nama koordinator produksi..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            {/* Production Checklist */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-700">
                  Checklist Persiapan Produksi
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {item.schedule.checklist.filter((c) => c.done).length} /{' '}
                  {item.schedule.checklist.length} siap
                </span>
              </div>

              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg mb-3">
                {item.schedule.checklist.map((chk) => (
                  <li
                    key={chk.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50"
                  >
                    <label className="flex items-center gap-3 flex-1 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        checked={chk.done}
                        onChange={() => toggleChecklistItem(chk.id)}
                        className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span
                        className={
                          chk.done
                            ? 'line-through text-slate-400'
                            : 'text-slate-800'
                        }
                      >
                        {chk.label}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeChecklistItem(chk.id)}
                      aria-label={`Hapus item ${chk.label}`}
                      className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleAddChecklist} className="flex gap-2">
                <input
                  type="text"
                  value={newChecklistLabel}
                  onChange={(e) => setNewChecklistLabel(e.target.value)}
                  placeholder="Tambah item persiapan baru..."
                  className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah</span>
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onTransitionNode('outline_konten')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Outline</span>
              </button>
              <button
                type="button"
                onClick={() => onTransitionNode('produksi_konten')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <span>Lanjut ke Produksi Konten</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 6: PRODUKSI KONTEN */}
        {item.currentNode === 'produksi_konten' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                  Tahap 06 dari 09
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Produksi Konten
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Pantau progres pengerjaan aset, simpan tautan draft, dan lakukan uji kelayakan sebelum publikasi.
                </p>
              </div>
              {item.production.revisionCount > 0 && (
                <div className="text-xs font-mono tabular-nums text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                  Revisi Produksi: {item.production.revisionCount}x
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Status Produksi Saat Ini
                </label>
                <select
                  value={item.production.status}
                  onChange={(e) =>
                    handleFieldChange({
                      production: {
                        ...item.production,
                        status: e.target
                          .value as ContentItem['production']['status'],
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                >
                  <option value="Persiapan">Persiapan</option>
                  <option value="Proses Take">Proses Take</option>
                  <option value="Editing">Editing</option>
                  <option value="Siap Review">Siap Review</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Tautan Draft / Folder Aset
                </label>
                <input
                  type="url"
                  value={item.production.draftLink}
                  onChange={(e) =>
                    handleFieldChange({
                      production: {
                        ...item.production,
                        draftLink: e.target.value,
                      },
                    })
                  }
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Catatan Produksi &amp; Quality Control
              </label>
              <textarea
                rows={3}
                value={item.production.notes}
                onChange={(e) =>
                  handleFieldChange({
                    production: { ...item.production, notes: e.target.value },
                  })
                }
                placeholder="Catat hasil review audio, warna, kesesuaian brand guidelines, dan akurasi data..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            {/* Decision Block: Hasil konten Layak / Tidak Layak */}
            <div className="pt-5 border-t border-slate-200">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Titik Keputusan Kelayakan
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Hasil Konten: Layak atau Tidak Layak?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Konten yang &ldquo;Tidak Layak&rdquo; akan diarahkan ke jalur Revisi Produksi sebelum kembali ditinjau.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Catatan Perbaikan (jika hasil Tidak Layak)
                  </label>
                  <input
                    type="text"
                    value={revisionInput}
                    onChange={(e) => setRevisionInput(e.target.value)}
                    placeholder="Contoh: Audio narasi kurang jernih di detik 0:12, perlu re-take / color grading..."
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onTransitionNode('jadwal_take')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembali ke Jadwal Take</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={triggerProductionRevision}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-900 bg-red-50 hover:bg-red-100 border border-red-300 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Tidak Layak — Revisi Produksi</span>
                    </button>
                    <button
                      type="button"
                      onClick={approveProductionProceed}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Layak — Lanjut ke Publikasi</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REVISION BRANCH: REVISI PRODUKSI */}
        {item.currentNode === 'revisi_produksi' && (
          <div className="space-y-5">
            <div className="border-b border-amber-200 bg-amber-50/70 -mx-6 -mt-6 px-6 py-5 rounded-t-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  Cabang Revisi Aktif · Revisi Produksi ke-
                  {item.production.revisionCount}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Revisi Produksi
              </h2>
              <p className="text-sm text-slate-700 mt-1">
                Lakukan perbaikan teknis/editorial pada materi konten, perbarui tautan draft terbaru, lalu kembali ke tahap Produksi Konten.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Daftar Perbaikan yang Harus Diselesaikan
              </label>
              <textarea
                rows={3}
                value={item.production.pendingRevisionNote}
                onChange={(e) =>
                  handleFieldChange({
                    production: {
                      ...item.production,
                      pendingRevisionNote: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Tautan Draft Hasil Perbaikan
              </label>
              <input
                type="url"
                value={item.production.draftLink}
                onChange={(e) =>
                  handleFieldChange({
                    production: {
                      ...item.production,
                      draftLink: e.target.value,
                    },
                  })
                }
                placeholder="https://drive.google.com/..."
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Catatan Hasil Perbaikan
              </label>
              <textarea
                rows={3}
                value={item.production.notes}
                onChange={(e) =>
                  handleFieldChange({
                    production: { ...item.production, notes: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={completeProductionRevision}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <CornerUpLeft className="w-4 h-4" aria-hidden="true" />
                <span>Selesai Revisi &amp; Kembali ke Produksi Konten</span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 7: PUBLIKASI KONTEN */}
        {item.currentNode === 'publikasi_konten' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                Tahap 07 dari 09
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Publikasi Konten
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Atur waktu tayang optimal, kanal distribusi resmi, caption publikasi, dan konfirmasi status penayangan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Tanggal Publikasi
                </label>
                <input
                  type="date"
                  value={item.publication.publishDate}
                  onChange={(e) =>
                    handleFieldChange({
                      publication: {
                        ...item.publication,
                        publishDate: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Jam Tayang Optimal
                </label>
                <input
                  type="time"
                  value={item.publication.publishTime}
                  onChange={(e) =>
                    handleFieldChange({
                      publication: {
                        ...item.publication,
                        publishTime: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Kanal Resmi
                </label>
                <input
                  type="text"
                  value={item.publication.channel}
                  onChange={(e) =>
                    handleFieldChange({
                      publication: {
                        ...item.publication,
                        channel: e.target.value,
                      },
                    })
                  }
                  placeholder="Contoh: Instagram Reels & LinkedIn"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Caption / Naskah Pengantar Publikasi
              </label>
              <textarea
                rows={4}
                value={item.publication.caption}
                onChange={(e) =>
                  handleFieldChange({
                    publication: {
                      ...item.publication,
                      caption: e.target.value,
                    },
                  })
                }
                placeholder="Tulis caption resmi, tagar kampanye, dan tautan rujukan..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Status Penayangan Konten
                </div>
                <div className="text-xs text-slate-600">
                  {item.publication.isPublished
                    ? 'Konten telah ditandai Sudah Dipublikasikan.'
                    : 'Konten berstatus Terjadwal dan menunggu konfirmasi tayang.'}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleFieldChange({
                    publication: {
                      ...item.publication,
                      isPublished: !item.publication.isPublished,
                    },
                  })
                }
                className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  item.publication.isPublished
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.publication.isPublished
                  ? 'Status: Sudah Dipublikasikan'
                  : 'Tandai Sudah Dipublikasikan'}
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onTransitionNode('produksi_konten')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Produksi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const updated = touchItem({
                    publication: { ...item.publication, isPublished: true },
                  });
                  onTransitionNode('evaluasi_engagement', updated);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <span>Publikasikan &amp; Pantau Respon Publik</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 8: RESPON PUBLIK (ENGAGEMENT) */}
        {item.currentNode === 'evaluasi_engagement' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                  Tahap 08 dari 09
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Evaluasi Respon Publik (Engagement)
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Catat capaian performa pasca-publikasi dan tentukan apakah respon publik memenuhi ekspektasi kampanye.
                </p>
              </div>
              {item.engagement.revisionCount > 0 && (
                <div className="text-xs font-mono tabular-nums text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                  Revisi Optimasi: {item.engagement.revisionCount}x
                </div>
              )}
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border border-slate-200 rounded-lg p-4 bg-slate-50/70">
              <div>
                <div className="text-xs text-slate-500">Total Jangkauan</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {item.engagement.reach.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Total Interaksi</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {totalInteractions.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Engagement Rate</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 mt-0.5">
                  {engagementRate}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">CTR Tautan</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {item.engagement.ctr.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Numeric Metrics Inputs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Reach / Jangkauan
                </label>
                <input
                  type="number"
                  min={0}
                  value={item.engagement.reach}
                  onChange={(e) =>
                    handleFieldChange({
                      engagement: {
                        ...item.engagement,
                        reach: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Likes
                </label>
                <input
                  type="number"
                  min={0}
                  value={item.engagement.likes}
                  onChange={(e) =>
                    handleFieldChange({
                      engagement: {
                        ...item.engagement,
                        likes: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Komentar
                </label>
                <input
                  type="number"
                  min={0}
                  value={item.engagement.comments}
                  onChange={(e) =>
                    handleFieldChange({
                      engagement: {
                        ...item.engagement,
                        comments: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Shares / Bagikan
                </label>
                <input
                  type="number"
                  min={0}
                  value={item.engagement.shares}
                  onChange={(e) =>
                    handleFieldChange({
                      engagement: {
                        ...item.engagement,
                        shares: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Saves / Simpan
                </label>
                <input
                  type="number"
                  min={0}
                  value={item.engagement.saves}
                  onChange={(e) =>
                    handleFieldChange({
                      engagement: {
                        ...item.engagement,
                        saves: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  CTR (%)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={item.engagement.ctr}
                  onChange={(e) =>
                    handleFieldChange({
                      engagement: {
                        ...item.engagement,
                        ctr: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            {/* Decision Block: Respon publik (engagement) bagus? */}
            <div className="pt-5 border-t border-slate-200">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Titik Keputusan Performa
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Respon Publik (Engagement) Bagus?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Jika &ldquo;Tidak&rdquo;, alur akan mencatat optimasi dan memutar kembali ke tahap Produksi Konten untuk penyempurnaan. Jika &ldquo;Ya&rdquo;, lanjut ke Evaluasi &amp; Laporan Hasil.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Catatan Optimasi / Re-edit (jika memilih Tidak)
                  </label>
                  <input
                    type="text"
                    value={revisionInput}
                    onChange={(e) => setRevisionInput(e.target.value)}
                    placeholder="Contoh: Ubah thumbnail slide pertama & perjelas CTA di caption..."
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onTransitionNode('publikasi_konten')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembali ke Publikasi</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={triggerEngagementRevision}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Tidak — Revisi &amp; Kembali ke Produksi</span>
                    </button>
                    <button
                      type="button"
                      onClick={approveEngagementProceed}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Ya — Lanjut ke Evaluasi &amp; Laporan</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REVISION BRANCH: REVISI OPTIMASI (ENGAGEMENT -> PRODUKSI) */}
        {item.currentNode === 'revisi_engagement' && (
          <div className="space-y-5">
            <div className="border-b border-amber-200 bg-amber-50/70 -mx-6 -mt-6 px-6 py-5 rounded-t-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  Jalur Revisi Pasca-Publikasi · Putaran ke-
                  {item.engagement.revisionCount}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Revisi Optimasi Konten
              </h2>
              <p className="text-sm text-slate-700 mt-1">
                Sesuai alur kerja, karena respon publik belum optimal, rumuskan perbaikan konten sebelum memutar kembali ke tahap Produksi Konten (Tahap 06).
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Rencana Perbaikan / Re-edit Konten
              </label>
              <textarea
                rows={4}
                value={item.engagement.pendingRevisionNote}
                onChange={(e) =>
                  handleFieldChange({
                    engagement: {
                      ...item.engagement,
                      pendingRevisionNote: e.target.value,
                    },
                  })
                }
                placeholder="Jelaskan elemen visual, hook, format, atau penjadwalan yang perlu diproduksi ulang..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={loopEngagementToProduction}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Terapkan Catatan &amp; Kembali ke Produksi Konten</span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 9: EVALUASI & LAPORAN HASIL */}
        {item.currentNode === 'evaluasi_laporan' && (
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs font-mono tabular-nums text-blue-700 mb-1">
                Tahap 09 dari 09
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Evaluasi &amp; Laporan Hasil
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Dokumentasikan pembelajaran utama, rangkuman dampak kehumasan, dan tentukan apakah kampanye berlanjut ke konten berikutnya.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Ringkasan Pembelajaran (Key Learnings)
              </label>
              <textarea
                rows={3}
                value={item.evaluation.learnings}
                onChange={(e) =>
                  handleFieldChange({
                    evaluation: {
                      ...item.evaluation,
                      learnings: e.target.value,
                    },
                  })
                }
                placeholder="Pola apa yang paling efektif menarik perhatian dan membangun kepercayaan publik?"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Ringkasan Performa &amp; Dampak Kehumasan
              </label>
              <textarea
                rows={3}
                value={item.evaluation.performanceTakeaway}
                onChange={(e) =>
                  handleFieldChange({
                    evaluation: {
                      ...item.evaluation,
                      performanceTakeaway: e.target.value,
                    },
                  })
                }
                placeholder="Perbandingan capaian terhadap KPI kampanye dan sentimen komentar audiens..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Catatan Laporan &amp; Rekomendasi Tindak Lanjut
              </label>
              <textarea
                rows={2}
                value={item.evaluation.reportNotes}
                onChange={(e) =>
                  handleFieldChange({
                    evaluation: {
                      ...item.evaluation,
                      reportNotes: e.target.value,
                    },
                  })
                }
                placeholder="Rekomendasi format/jam tayang untuk publikasi seri berikutnya..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            {/* Decision Block: Lanjut bikin konten lain? */}
            <div className="pt-5 border-t border-slate-200">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Titik Keputusan Akhir Alur
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Lanjut Bikin Konten Lain?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Pilih &ldquo;Ya&rdquo; untuk membuat item konten baru dengan konteks kampanye ini dan langsung mulai dari Riset &amp; Analisis Audiens, atau &ldquo;Tidak&rdquo; untuk menandai alur ini Selesai.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onTransitionNode('evaluasi_engagement')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembali ke Engagement</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const updated = touchItem({
                          evaluation: {
                            ...item.evaluation,
                            continueNextContent: 'ya',
                            completedAt: new Date().toISOString(),
                          },
                        });
                        onUpdateItem(updated);
                        onCreateFollowUpContent(updated);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Ya — Buat Konten Lain (Tahap 01)</span>
                    </button>
                    <button
                      type="button"
                      onClick={completeWorkflowSelesai}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Tidak — Tandai Selesai</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FINAL STATE: SELESAI */}
        {item.currentNode === 'selesai' && (
          <div className="space-y-6">
            <div className="border-b border-emerald-200 bg-emerald-50/60 -mx-6 -mt-6 px-6 py-5 rounded-t-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Alur Kerja Selesai</span>
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Ringkasan Penyelesaian Konten Kehumasan
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Seluruh rangkaian perencanaan, produksi, publikasi, hingga evaluasi telah tuntas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCreateFollowUpContent(item)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buat Konten Lanjutan</span>
              </button>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border border-slate-200 rounded-lg p-4">
              <div>
                <div className="text-xs text-slate-500">Jangkauan (Reach)</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {item.engagement.reach.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Engagement Rate</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-emerald-700 mt-0.5">
                  {engagementRate}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Total Revisi</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                  {totalRevs}x
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Tanggal Tayang</div>
                <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 mt-1">
                  {item.publication.publishDate || '-'}
                </div>
              </div>
            </div>

            {/* Summary Details Table */}
            <dl className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-xs font-medium text-slate-500">Kampanye &amp; Tujuan</dt>
                <dd className="text-sm text-slate-900 sm:col-span-2">
                  {item.campaignName} · {item.campaign.goals.join(', ') || '-'}
                </dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-xs font-medium text-slate-500">Format &amp; Kanal</dt>
                <dd className="text-sm text-slate-900 sm:col-span-2">
                  {item.contentAnalysis.format} · {item.publication.channel || item.contentAnalysis.platform}
                </dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-xs font-medium text-slate-500">Pembelajaran Utama</dt>
                <dd className="text-sm text-slate-800 sm:col-span-2">
                  {item.evaluation.learnings || 'Belum ada catatan pembelajaran.'}
                </dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-xs font-medium text-slate-500">Takeaway Performa</dt>
                <dd className="text-sm text-slate-800 sm:col-span-2">
                  {item.evaluation.performanceTakeaway || 'Belum ada catatan performa.'}
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex justify-between items-center">
              <button
                type="button"
                onClick={() => onTransitionNode('evaluasi_laporan')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buka Kembali Tahap Evaluasi</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Revision History Log */}
      {item.revisionHistory.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900">
                Riwayat Revisi Konten
              </h3>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {item.revisionHistory.length} catatan
            </span>
          </div>
          <ul className="divide-y divide-slate-100">
            {item.revisionHistory.map((rev) => (
              <li key={rev.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-medium text-amber-800">
                    {rev.stageLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(rev.timestamp).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{rev.note}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
