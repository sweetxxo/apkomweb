import React from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  CornerUpLeft,
  GitBranch,
  RotateCcw,
} from 'lucide-react';
import { ContentItem, WorkflowNodeId } from '../types/workflow';
import { getCanonicalStageIndex } from '../data/workflowConfig';

interface FlowchartMapProps {
  item: ContentItem;
  onSelectStage: (nodeId: WorkflowNodeId) => void;
  onBackToWorkspace: () => void;
}

interface NodeCardProps {
  nodeId: WorkflowNodeId;
  step?: string;
  title: string;
  subtitle?: string;
  currentNode: WorkflowNodeId;
  visitedNodes: WorkflowNodeId[];
  revisionCount?: number;
  isRevision?: boolean;
  onClick: (nodeId: WorkflowNodeId) => void;
}

function FlowNodeCard({
  nodeId,
  step,
  title,
  subtitle,
  currentNode,
  visitedNodes,
  revisionCount,
  isRevision = false,
  onClick,
}: NodeCardProps) {
  const isActive = currentNode === nodeId;
  const isCompleted =
    !isActive &&
    visitedNodes.includes(nodeId) &&
    getCanonicalStageIndex(currentNode) > getCanonicalStageIndex(nodeId);
  const isVisited = visitedNodes.includes(nodeId);

  let containerClass =
    'bg-white border-slate-200 text-slate-800 hover:border-slate-300';
  let statusText = 'Belum Dilalui';
  let statusClass = 'text-slate-400';

  if (isActive && isRevision) {
    containerClass =
      'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-200';
    statusText = 'Sedang Revisi';
    statusClass = 'text-amber-700 font-semibold';
  } else if (isActive && nodeId === 'selesai') {
    containerClass =
      'bg-emerald-50 border-emerald-600 text-emerald-950 ring-2 ring-emerald-200';
    statusText = 'Selesai';
    statusClass = 'text-emerald-700 font-semibold';
  } else if (isActive) {
    containerClass =
      'bg-blue-50/70 border-blue-700 text-slate-900 ring-2 ring-blue-200';
    statusText = 'Tahap Aktif';
    statusClass = 'text-blue-700 font-semibold';
  } else if (isCompleted) {
    containerClass =
      'bg-emerald-50/40 border-emerald-200 text-slate-800 hover:border-emerald-300';
    statusText = 'Selesai';
    statusClass = 'text-emerald-700 font-medium';
  } else if (isVisited) {
    containerClass =
      'bg-slate-50 border-slate-300 text-slate-800 hover:border-slate-400';
    statusText = 'Pernah Dilalui';
    statusClass = 'text-slate-600';
  }

  return (
    <button
      type="button"
      onClick={() => onClick(nodeId)}
      className={`w-full text-left rounded-lg border px-4 py-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-700 ${containerClass}`}
    >
      <div className="flex items-center justify-between gap-2 text-xs mb-1">
        <span className="font-mono tabular-nums text-slate-500">
          {step ? `Tahap ${step}` : isRevision ? 'Jalur Revisi' : 'Akhir Alur'}
        </span>
        <span className={`inline-flex items-center gap-1 ${statusClass}`}>
          {isCompleted && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
          {isRevision && (revisionCount ?? 0) > 0 && (
            <span className="font-mono tabular-nums">({revisionCount}x) · </span>
          )}
          <span>{statusText}</span>
        </span>
      </div>
      <div className="font-semibold text-sm leading-snug text-slate-900">
        {title}
      </div>
      {subtitle && (
        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{subtitle}</p>
      )}
    </button>
  );
}

function DecisionNode({
  question,
  leftLabel,
  rightLabel,
  activeChoice,
}: {
  question: string;
  leftLabel: string;
  rightLabel: string;
  activeChoice?: 'left' | 'right' | null;
}) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/80 px-4 py-3">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-1">
        <GitBranch className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
        <span>Titik Keputusan</span>
      </div>
      <div className="text-sm font-semibold text-slate-900">{question}</div>
      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className={activeChoice === 'left' ? 'font-semibold text-emerald-700' : ''}>
          Jalur Lanjut: {leftLabel}
        </span>
        <span aria-hidden="true" className="text-slate-300">|</span>
        <span className={activeChoice === 'right' ? 'font-semibold text-amber-700' : ''}>
          Jalur Revisi / Ulang: {rightLabel}
        </span>
      </div>
    </div>
  );
}

export const FlowchartMap: React.FC<FlowchartMapProps> = ({
  item,
  onSelectStage,
  onBackToWorkspace,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Peta Alur Kerja: Program Kehumasan — Penjadwalan Konten Optimal
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Klik salah satu simpul di bawah ini untuk membuka tahap tersebut pada{' '}
            <span className="font-medium text-slate-700">{item.title}</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToWorkspace}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Kembali ke Form Tahap Aktif
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-xs text-slate-600 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-blue-50 border-2 border-blue-700 inline-block" />
          <span>Tahap Aktif Saat Ini</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-emerald-50 border border-emerald-400 inline-block" />
          <span>Sudah Diselesaikan</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-amber-50 border-2 border-amber-500 inline-block" />
          <span>Dalam Proses Revisi</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-white border border-slate-300 inline-block" />
          <span>Tahap Berikutnya</span>
        </div>
      </div>

      {/* Flowchart Grid */}
      <div className="mt-6 space-y-4 max-w-4xl mx-auto">
        {/* Stage 1 -> 2 -> 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <FlowNodeCard
            nodeId="riset_audiens"
            step="01"
            title="Riset & Analisis Audiens"
            subtitle={item.audience.segment || 'Segmen, demografi, pain points'}
            currentNode={item.currentNode}
            visitedNodes={item.visitedNodes}
            onClick={onSelectStage}
          />
          <FlowNodeCard
            nodeId="tujuan_kampanye"
            step="02"
            title="Tentukan Tujuan Kampanye"
            subtitle={item.campaign.goals.join(', ') || 'Tujuan PR & pesan kunci'}
            currentNode={item.currentNode}
            visitedNodes={item.visitedNodes}
            onClick={onSelectStage}
          />
          <FlowNodeCard
            nodeId="analisis_konten"
            step="03"
            title="Analisis Content"
            subtitle={`${item.contentAnalysis.format} · ${item.contentAnalysis.platform}`}
            currentNode={item.currentNode}
            visitedNodes={item.visitedNodes}
            onClick={onSelectStage}
          />
        </div>

        <div className="flex justify-center">
          <ArrowDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
        </div>

        {/* Stage 4 + Decision + Revisi Outline */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5">
            <FlowNodeCard
              nodeId="outline_konten"
              step="04"
              title="Outline Content"
              subtitle="Hook, poin utama, & call-to-action"
              currentNode={item.currentNode}
              visitedNodes={item.visitedNodes}
              onClick={onSelectStage}
            />
          </div>
          <div className="md:col-span-3">
            <DecisionNode
              question="Apakah Perlu Revisi?"
              leftLabel="Tidak (Lanjut)"
              rightLabel="Ya (Revisi)"
              activeChoice={
                item.outline.needsRevision === 'tidak'
                  ? 'left'
                  : item.outline.needsRevision === 'ya'
                    ? 'right'
                    : null
              }
            />
          </div>
          <div className="md:col-span-4 flex items-center gap-2">
            <ArrowRight className="w-4 h-4 text-amber-600 shrink-0 hidden md:block" aria-hidden="true" />
            <div className="flex-1">
              <FlowNodeCard
                nodeId="revisi_outline"
                title="Revisi Outline"
                subtitle="Catat revisi lalu kembali ke Outline Content"
                currentNode={item.currentNode}
                visitedNodes={item.visitedNodes}
                revisionCount={item.outline.revisionCount}
                isRevision
                onClick={onSelectStage}
              />
              <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 justify-end">
                <CornerUpLeft className="w-3 h-3" aria-hidden="true" />
                <span>Kembali ke Tahap 04</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <ArrowDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
          <span>Jika Tidak Perlu Revisi</span>
        </div>

        {/* Stage 5 */}
        <div className="max-w-md mx-auto">
          <FlowNodeCard
            nodeId="jadwal_take"
            step="05"
            title="Penentuan Jadwal Take Konten"
            subtitle={`${item.schedule.takeDate || 'Tanggal belum diatur'} · ${item.schedule.pic || 'PIC belum dipilih'}`}
            currentNode={item.currentNode}
            visitedNodes={item.visitedNodes}
            onClick={onSelectStage}
          />
        </div>

        <div className="flex justify-center">
          <ArrowDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
        </div>

        {/* Stage 6 + Decision + Revisi Produksi */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5">
            <FlowNodeCard
              nodeId="produksi_konten"
              step="06"
              title="Produksi Konten"
              subtitle={`Status: ${item.production.status}`}
              currentNode={item.currentNode}
              visitedNodes={item.visitedNodes}
              onClick={onSelectStage}
            />
          </div>
          <div className="md:col-span-3">
            <DecisionNode
              question="Hasil Konten Layak?"
              leftLabel="Layak"
              rightLabel="Tidak Layak"
              activeChoice={
                item.production.feasibility === 'layak'
                  ? 'left'
                  : item.production.feasibility === 'tidak_layak'
                    ? 'right'
                    : null
              }
            />
          </div>
          <div className="md:col-span-4 flex items-center gap-2">
            <ArrowRight className="w-4 h-4 text-amber-600 shrink-0 hidden md:block" aria-hidden="true" />
            <div className="flex-1">
              <FlowNodeCard
                nodeId="revisi_produksi"
                title="Revisi Produksi"
                subtitle="Perbaikan kualitas lalu kembali ke Produksi Konten"
                currentNode={item.currentNode}
                visitedNodes={item.visitedNodes}
                revisionCount={item.production.revisionCount}
                isRevision
                onClick={onSelectStage}
              />
              <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 justify-end">
                <CornerUpLeft className="w-3 h-3" aria-hidden="true" />
                <span>Kembali ke Tahap 06</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <ArrowDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
          <span>Jika Hasil Konten Layak</span>
        </div>

        {/* Stage 7 */}
        <div className="max-w-md mx-auto">
          <FlowNodeCard
            nodeId="publikasi_konten"
            step="07"
            title="Publikasi Konten"
            subtitle={
              item.publication.isPublished
                ? `Dipublikasikan · ${item.publication.channel}`
                : `Terjadwal ${item.publication.publishDate || '-'} · ${item.publication.channel}`
            }
            currentNode={item.currentNode}
            visitedNodes={item.visitedNodes}
            onClick={onSelectStage}
          />
        </div>

        <div className="flex justify-center">
          <ArrowDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
        </div>

        {/* Stage 8 + Decision + Revisi Optimasi */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5">
            <FlowNodeCard
              nodeId="evaluasi_engagement"
              step="08"
              title="Respon Publik (Engagement)"
              subtitle={`Reach ${item.engagement.reach.toLocaleString('id-ID')} · Likes ${item.engagement.likes.toLocaleString('id-ID')}`}
              currentNode={item.currentNode}
              visitedNodes={item.visitedNodes}
              onClick={onSelectStage}
            />
          </div>
          <div className="md:col-span-3">
            <DecisionNode
              question="Respon Publik Bagus?"
              leftLabel="Ya (Evaluasi)"
              rightLabel="Tidak (Revisi)"
              activeChoice={
                item.engagement.isGoodResponse === 'ya'
                  ? 'left'
                  : item.engagement.isGoodResponse === 'tidak'
                    ? 'right'
                    : null
              }
            />
          </div>
          <div className="md:col-span-4 flex items-center gap-2">
            <ArrowRight className="w-4 h-4 text-amber-600 shrink-0 hidden md:block" aria-hidden="true" />
            <div className="flex-1">
              <FlowNodeCard
                nodeId="revisi_engagement"
                title="Revisi Optimasi Konten"
                subtitle="Catat optimasi lalu putar balik ke Produksi Konten (Tahap 06)"
                currentNode={item.currentNode}
                visitedNodes={item.visitedNodes}
                revisionCount={item.engagement.revisionCount}
                isRevision
                onClick={onSelectStage}
              />
              <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-700 justify-end">
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Loop kembali ke Tahap 06 (Produksi Konten)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <ArrowDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
          <span>Jika Respon Publik Bagus (Ya)</span>
        </div>

        {/* Stage 9 + Final Decision + Selesai / Lanjut Konten Lain */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5">
            <FlowNodeCard
              nodeId="evaluasi_laporan"
              step="09"
              title="Evaluasi & Laporan Hasil"
              subtitle="Ringkasan pembelajaran, performa, & rekomendasi"
              currentNode={item.currentNode}
              visitedNodes={item.visitedNodes}
              onClick={onSelectStage}
            />
          </div>
          <div className="md:col-span-4">
            <DecisionNode
              question="Lanjut Bikin Konten Lain?"
              leftLabel="Tidak (Selesai)"
              rightLabel="Ya (Konten Baru -> Tahap 01)"
              activeChoice={
                item.evaluation.continueNextContent === 'tidak'
                  ? 'left'
                  : item.evaluation.continueNextContent === 'ya'
                    ? 'right'
                    : null
              }
            />
          </div>
          <div className="md:col-span-3">
            <FlowNodeCard
              nodeId="selesai"
              title="Selesai"
              subtitle="Laporan kampanye final & arsip selesai"
              currentNode={item.currentNode}
              visitedNodes={item.visitedNodes}
              onClick={onSelectStage}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
