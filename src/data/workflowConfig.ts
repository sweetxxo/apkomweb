import { StageDefinition, WorkflowNodeId } from '../types/workflow';

export const TEAM_MEMBERS = [
  { name: 'Abdurrahman Farisy', nim: '1414425013' },
  { name: 'Abimanyu Akusara Fadilah', nim: '1414425051' },
  { name: 'Nauval AryoTama', nim: '1414425031' },
];

export const CAMPAIGN_GOAL_OPTIONS = [
  'Brand Awareness',
  'Edukasi Publik',
  'Engagement',
  'Kepercayaan & Reputasi',
  'Manajemen Krisis & Klarifikasi',
  'Dukungan Komunitas',
];

export const CONTENT_FORMAT_OPTIONS = [
  'Short Video / Reels',
  'Carousel Edukatif',
  'Artikel & Siaran Pers',
  'Infografis Data',
  'Video Dokumenter Mini',
  'Podcast / Audio Clip',
];

export const PLATFORM_OPTIONS = [
  'Instagram',
  'TikTok',
  'LinkedIn',
  'YouTube Shorts',
  'Website & Portal Berita',
  'X (Twitter)',
];

export const PRIMARY_STAGES: StageDefinition[] = [
  {
    id: 'riset_audiens',
    stepNumber: '01',
    title: 'Riset & Analisis Audiens',
    shortTitle: 'Riset Audiens',
    description: 'Petakan segmen target, profil demografi, pain points, dan insight audiens.',
  },
  {
    id: 'tujuan_kampanye',
    stepNumber: '02',
    title: 'Tentukan Tujuan Kampanye',
    shortTitle: 'Tujuan Kampanye',
    description: 'Tetapkan tujuan kehumasan, pesan kunci, dan indikator keberhasilan.',
  },
  {
    id: 'analisis_konten',
    stepNumber: '03',
    title: 'Analisis Content',
    shortTitle: 'Analisis Konten',
    description: 'Tentukan angle konten, format, platform distribusi, dan catatan tren.',
  },
  {
    id: 'outline_konten',
    stepNumber: '04',
    title: 'Outline Content',
    shortTitle: 'Outline Content',
    description: 'Susun hook, poin utama, CTA, dan evaluasi apakah outline perlu revisi.',
  },
  {
    id: 'jadwal_take',
    stepNumber: '05',
    title: 'Penentuan Jadwal Take Konten',
    shortTitle: 'Jadwal Take',
    description: 'Atur tanggal, waktu, lokasi, PIC, serta daftar persiapan produksi.',
  },
  {
    id: 'produksi_konten',
    stepNumber: '06',
    title: 'Produksi Konten',
    shortTitle: 'Produksi Konten',
    description: 'Pantau proses produksi, tautan draft, dan uji kelayakan hasil konten.',
  },
  {
    id: 'publikasi_konten',
    stepNumber: '07',
    title: 'Publikasi Konten',
    shortTitle: 'Publikasi',
    description: 'Jadwalkan waktu tayang, kanal resmi, caption, dan konfirmasi publikasi.',
  },
  {
    id: 'evaluasi_engagement',
    stepNumber: '08',
    title: 'Respon Publik (Engagement)',
    shortTitle: 'Respon Publik',
    description: 'Catat metrik jangkauan dan interaksi untuk menilai respon audiens.',
  },
  {
    id: 'evaluasi_laporan',
    stepNumber: '09',
    title: 'Evaluasi & Laporan Hasil',
    shortTitle: 'Evaluasi & Laporan',
    description: 'Rangkum pembelajaran kampanye dan putuskan kelanjutan konten berikutnya.',
  },
];

export const NODE_LABELS: Record<WorkflowNodeId, string> = {
  riset_audiens: 'Riset & Analisis Audiens',
  tujuan_kampanye: 'Tentukan Tujuan Kampanye',
  analisis_konten: 'Analisis Content',
  outline_konten: 'Outline Content',
  revisi_outline: 'Revisi Outline',
  jadwal_take: 'Penentuan Jadwal Take Konten',
  produksi_konten: 'Produksi Konten',
  revisi_produksi: 'Revisi Produksi',
  publikasi_konten: 'Publikasi Konten',
  evaluasi_engagement: 'Respon Publik (Engagement)',
  revisi_engagement: 'Revisi Optimasi Konten',
  evaluasi_laporan: 'Evaluasi & Laporan Hasil',
  selesai: 'Selesai',
};

export function getCanonicalStageIndex(nodeId: WorkflowNodeId): number {
  switch (nodeId) {
    case 'riset_audiens':
      return 0;
    case 'tujuan_kampanye':
      return 1;
    case 'analisis_konten':
      return 2;
    case 'outline_konten':
    case 'revisi_outline':
      return 3;
    case 'jadwal_take':
      return 4;
    case 'produksi_konten':
    case 'revisi_produksi':
      return 5;
    case 'publikasi_konten':
      return 6;
    case 'evaluasi_engagement':
    case 'revisi_engagement':
      return 7;
    case 'evaluasi_laporan':
      return 8;
    case 'selesai':
      return 9;
  }
}

export function isRevisionNode(nodeId: WorkflowNodeId): boolean {
  return (
    nodeId === 'revisi_outline' ||
    nodeId === 'revisi_produksi' ||
    nodeId === 'revisi_engagement'
  );
}

export function getTotalRevisions(item: {
  outline: { revisionCount: number };
  production: { revisionCount: number };
  engagement: { revisionCount: number };
}): number {
  return (
    item.outline.revisionCount +
    item.production.revisionCount +
    item.engagement.revisionCount
  );
}
