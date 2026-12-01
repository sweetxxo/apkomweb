export type WorkflowNodeId =
  | 'riset_audiens'
  | 'tujuan_kampanye'
  | 'analisis_konten'
  | 'outline_konten'
  | 'revisi_outline'
  | 'jadwal_take'
  | 'produksi_konten'
  | 'revisi_produksi'
  | 'publikasi_konten'
  | 'evaluasi_engagement'
  | 'revisi_engagement'
  | 'evaluasi_laporan'
  | 'selesai';

export interface RevisionEntry {
  id: string;
  stage: 'outline' | 'produksi' | 'engagement';
  stageLabel: string;
  note: string;
  timestamp: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface ContentItem {
  id: string;
  title: string;
  campaignName: string;
  currentNode: WorkflowNodeId;
  visitedNodes: WorkflowNodeId[];
  updatedAt: string;
  createdAt: string;

  // Stage 1: Riset & Analisis Audiens
  audience: {
    segment: string;
    demographics: string;
    painPoints: string;
    insights: string;
  };

  // Stage 2: Tentukan Tujuan Kampanye
  campaign: {
    goals: string[];
    keyMessage: string;
    primaryKpi: string;
  };

  // Stage 3: Analisis Content
  contentAnalysis: {
    angle: string;
    format: string;
    platform: string;
    trendNotes: string;
  };

  // Stage 4: Outline Content & Revisi Outline
  outline: {
    hook: string;
    keyPoints: string;
    cta: string;
    needsRevision: 'belum' | 'ya' | 'tidak';
    pendingRevisionNote: string;
    revisionCount: number;
  };

  // Stage 5: Penentuan Jadwal Take Konten
  schedule: {
    takeDate: string;
    takeTime: string;
    location: string;
    pic: string;
    checklist: ChecklistItem[];
  };

  // Stage 6: Produksi Konten & Revisi Produksi
  production: {
    status: 'Persiapan' | 'Proses Take' | 'Editing' | 'Siap Review';
    draftLink: string;
    notes: string;
    feasibility: 'belum' | 'layak' | 'tidak_layak';
    pendingRevisionNote: string;
    revisionCount: number;
  };

  // Stage 7: Publikasi Konten
  publication: {
    publishDate: string;
    publishTime: string;
    channel: string;
    caption: string;
    isPublished: boolean;
  };

  // Stage 8: Respon Publik (Engagement) & Revisi
  engagement: {
    reach: number;
    likes: number;
    comments: number;
    shares: number;
    saves: number;
    ctr: number;
    isGoodResponse: 'belum' | 'ya' | 'tidak';
    pendingRevisionNote: string;
    revisionCount: number;
  };

  // Stage 9: Evaluasi & Laporan Hasil
  evaluation: {
    learnings: string;
    performanceTakeaway: string;
    reportNotes: string;
    continueNextContent: 'belum' | 'ya' | 'tidak';
    completedAt: string;
  };

  revisionHistory: RevisionEntry[];
}

export interface StageDefinition {
  id: WorkflowNodeId;
  stepNumber: string;
  title: string;
  shortTitle: string;
  description: string;
  isRevisionNode?: boolean;
  parentStageId?: WorkflowNodeId;
}
