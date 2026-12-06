export type CutStatus = 
  | 'Done' 
  | 'WIP' 
  | 'Revision' 
  | 'Waiting' 
  | 'Approval' 
  | 'Hold' 
  | 'Ready' 
  | 'Done SPV' 
  | 'Done Transit';

export type CutGrade = 'S' | 'A' | 'A1' | 'A2' | 'B' | 'C' | 'BG';

export type UnitNaming = 'Cut' | 'Shot' | 'Scene' | 'Section';
export type GroupNaming = 'Sequence' | 'Section' | 'Batch' | 'Act';

export interface TerminologyConfig {
  unit: UnitNaming;
  group: GroupNaming;
}

export type DepartmentType = 
  | 'Storyboard'
  | 'Layout'
  | 'Key Animation'
  | 'In-Between'
  | 'Clean-up'
  | 'Color'
  | 'Background'
  | 'Compositing'
  | 'Editing'
  | 'QC';

export interface Artist {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: DepartmentType;
  avatar?: string;
  capacity: number; // percentage e.g. 85
  assignedCuts: number;
  heatmap: number[]; // 4 weeks workload percentage e.g. [110, 85, 60, 20]
  isOOO?: boolean;
  oooNote?: string;
}

export interface PipelineStageProgress {
  keyAnim: CutStatus;
  inBetween: CutStatus;
  cleanup: CutStatus;
  color: CutStatus;
  compositing: CutStatus;
  editing?: CutStatus;
}

export interface TimecodeAnnotation {
  version?: string;
  id: string;
  timecode: string; // e.g. "00:02.14"
  seconds: number;
  frameNumber?: number;
  author: string;
  role: string;
  avatar?: string;
  text: string;
  tag?: 'Fix' | 'Approve' | 'Timing' | 'Color' | 'In-Between' | 'Key Poses' | 'Audio Sync';
  resolved: boolean;
  createdAt: string;
}

export interface ReviewComment {
  id: string;
  author: string;
  avatar?: string;
  timestamp: string;
  timecode: string; // e.g. "00:14"
  frameNumber: number;
  text: string;
  resolved: boolean;
  statusChange?: CutStatus;
}

export interface CutVersion {
  version: string; // e.g. "v001", "v002", "v003"
  uploadedAt: string;
  uploader: string;
  fileSize: string;
  previewUrl: string;
  notes: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  format: 'TV Anime Series' | 'Feature Film' | 'Web Anime / ONA' | 'Game Cinematics';
  fps: number;
  resolution: string;
  director: string;
  totalEpisodes: number;
  currentEpisodeId: string;
  description?: string;
  status: 'In Production' | 'Pre-Production' | 'Post-Production' | 'Completed';
}

export interface Episode {
  id: string; // e.g. "Episode 01", "Episode 04"
  projectId: string;
  number: number;
  title: string;
  code: string;
  status: string;
  director: string;
  targetAirDate: string;
  totalCutsPlanned: number;
  worksheetName: string;
  description?: string;
}

export interface ProductionCut {
  projectId?: string;
  workflowStatus?: CutStatus;
  id: string;
  episodeId?: string; // Links cut to specific episode e.g. "Episode 04"
  code: string; // e.g. "CUT-001"
  fullCode: string; // e.g. "PJTK_8002_08C_000001"
  sequenceId: string; // e.g. "SEQ_01"
  sequenceName: string; // e.g. "SEQUENCE 01 - INTRODUCTION"
  sceneCode: string; // e.g. "Sc01"
  durationSec: number; // e.g. 4.5
  durationFrames: number; // e.g. 108
  grade: CutGrade;
  animatorId: string;
  animatorName: string;
  animatorInitials: string;
  stages: PipelineStageProgress;
  approvalStatus: 'Approved' | 'Pending' | 'Revision' | 'Not Requested';
  notes?: string;
  character?: string;
  location?: string;
  version: string;
  thumbnail?: string;
  updatedAt: string;
  lastModifiedBy?: string;
  comments?: ReviewComment[];
  versions?: CutVersion[];
  tags?: string[];
  priority?: 'High' | 'Medium' | 'Low' | 'Urgent';
  videoUrl?: string;
  youtubeVideoId?: string;
  youtubePrivacyStatus?: 'unlisted' | 'private' | 'public';
  timecodeAnnotations?: TimecodeAnnotation[];
  reviewStatus?: 'Approved' | 'Revision' | 'Pending' | 'Ready for Review';
}

export interface SequenceGroup {
  id: string;
  name: string;
  description?: string;
  cuts: ProductionCut[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  timestamp: string;
  type: 'approval' | 'revision' | 'sync' | 'assignment' | 'upload' | 'comment';
  cutId?: string;
  read: boolean;
  author: string;
  stage?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  timeAgo: string;
  user: string;
  action: string;
  target: string;
  detail: string;
  type: 'status' | 'assign' | 'sync' | 'approval' | 'comment' | 'create';
  previousValue?: string;
  newValue?: string;
}

export interface GoogleSheetsColumnMap {
  sheetColumn: string;
  appField: string;
  type: 'string' | 'number' | 'status' | 'person' | 'date';
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  worksheetName: string;
  url: string;
  isConnected: boolean;
  autoSync: boolean;
  syncIntervalSec: number;
  lastSynced: string;
  syncStatus: 'Up to date' | 'Syncing' | 'Conflict' | 'Offline';
  syncCount: number;
  conflictsCount: number;
  columnMappings: GoogleSheetsColumnMap[];
}

export interface TimelineSubtask {
  id: string;
  name: string;
  dept: 'STB' | 'LO' | 'ANIM' | 'COMP' | 'COLOR';
  status: CutStatus;
  startDayOffset: number; // e.g. 2 days from timeline start
  durationDays: number;
  progressPercent: number;
}

export interface TimelineScene {
  id: string;
  name: string;
  durationFrames: number;
  subtasks: TimelineSubtask[];
}

export interface TimelineSequence {
  id: string;
  name: string;
  durationFrames: number;
  isExpanded: boolean;
  scenes: TimelineScene[];
}

export interface FilterState {
  search: string;
  sequence: string;
  department: string;
  status: string;
  grade: string;
  animator: string;
}

export interface WorkspaceData {
  projects: Project[];
  episodes: Episode[];
  cuts: ProductionCut[];
  artists: Artist[];
  timeline: TimelineSequence[];
  auditLogs: AuditLog[];
}

export interface WorkspaceSnapshot {
  revision: number;
  data: WorkspaceData;
}

export interface ReviewLink {
  token: string;
  expiresAt: string;
}

export interface SharedReview {
  cutCode: string;
  version: string;
  videoUrl: string;
  fps: number;
  annotations: TimecodeAnnotation[];
  approvalStatus: ProductionCut['approvalStatus'] | null;
}
