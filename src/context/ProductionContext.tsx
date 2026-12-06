import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { 
  ProductionCut, 
  Artist, 
  NotificationItem, 
  AuditLog, 
  GoogleSheetsConfig, 
  CutStatus, 
  FilterState, 
  TimelineSequence,
  Project,
  Episode,
  TerminologyConfig,
  UnitNaming,
  GroupNaming,
  TimecodeAnnotation,
  WorkspaceData,
  WorkspaceSnapshot
} from '../types';
import { 
  initialCuts, 
  initialArtists, 
  initialNotifications, 
  initialAuditLogs, 
  initialGoogleSheetsConfig, 
  initialTimelineData,
  initialProjects,
  initialEpisodes
} from '../data/initialData';
import { fetchLiveGoogleSheetData, detectGoogleSheetChanges, SheetChangeDiff } from '../services/googleSheetsSync';
import { playLiveSheetUpdateChime, playAlertChime, playApprovalChime } from '../utils/soundEffects';
import { useTeamSync } from './useTeamSync';
import { requestDesktopNotificationPermission, showDesktopNotification } from '../utils/desktopNotification';

export type ActiveTab = 'Dashboard' | 'Production Table' | 'Video Approval' | 'Timeline' | 'Workload' | 'Board' | 'Overview';

interface ProductionContextType {
  isShared: boolean;
  teamSync: ReturnType<typeof useTeamSync>;

  // Terminology Preferences (Cut vs Shot vs Section / Sequence vs Section vs Batch vs Act)
  terminology: TerminologyConfig;
  setTerminology: (config: TerminologyConfig) => void;
  updateTerminology: (unit?: UnitNaming, group?: GroupNaming) => void;
  getUnitLabel: (plural?: boolean) => string;
  getGroupLabel: (plural?: boolean) => string;

  // Sound & Desktop Notifications
  isSoundEnabled: boolean;
  toggleSound: () => void;
  isDesktopNotifEnabled: boolean;
  requestDesktopNotif: () => Promise<boolean>;

  // Recently updated cuts (for live glow/pulse animation)
  recentlyUpdatedCutIds: Record<string, number>;

  // Projects & Episodes
  projects: Project[];
  currentProject: Project;
  setCurrentProject: (proj: Project) => void;
  addProject: (newProj: Partial<Project>) => void;
  isNewProjectModalOpen: boolean;
  setIsNewProjectModalOpen: (open: boolean) => void;

  episodes: Episode[];
  currentEpisode: string;
  setCurrentEpisode: (epId: string) => void;
  addEpisode: (newEp: Partial<Episode>) => void;
  isNewEpisodeModalOpen: boolean;
  setIsNewEpisodeModalOpen: (open: boolean) => void;

  // Navigation & Theme
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isDark: boolean;
  toggleTheme: () => void;

  // Cuts & Production Data
  cuts: ProductionCut[];
  artists: Artist[];
  selectedCutIds: string[];
  toggleSelectCut: (id: string) => void;
  selectAllCuts: (select: boolean) => void;
  updateCutStatus: (cutId: string, stageKey: keyof ProductionCut['stages'], newStatus: CutStatus) => void;
  updateApprovalStatus: (cutId: string, newApproval: 'Approved' | 'Pending' | 'Revision' | 'Not Requested', note?: string) => void;
  addCut: (newCut: Partial<ProductionCut>) => void;
  deleteCut: (cutId: string) => void;
  bulkUpdateStatus: (stageKey: keyof ProductionCut['stages'], newStatus: CutStatus) => void;
  bulkAssignArtist: (artistId: string) => void;

  // Active Cut Review Modal
  selectedCutForDetail: ProductionCut | null;
  setSelectedCutForDetail: (cut: ProductionCut | null) => void;
  addCommentToCut: (cutId: string, text: string, timecode?: string, frame?: number) => void;

  // Video review
  moveCut: (cutId: string, status: CutStatus, note?: string) => void;
  uploadVideoToCut: (cutId: string, videoData: { videoUrl: string; youtubeVideoId?: string; title: string; notes?: string; fileSize?: string; uploader?: string; privacyStatus?: 'unlisted' | 'private' | 'public'; statusChange?: CutStatus }) => void;
  addTimecodeAnnotation: (cutId: string, annotation: Omit<TimecodeAnnotation, 'id' | 'createdAt'>) => void;
  resolveTimecodeAnnotation: (cutId: string, annotationId: string) => void;
  deleteTimecodeAnnotation: (cutId: string, annotationId: string) => void;
  selectedApprovalCutId: string | null;
  setSelectedApprovalCutId: (id: string | null) => void;

  // Timeline
  timelineData: TimelineSequence[];
  setTimelineData: React.Dispatch<React.SetStateAction<TimelineSequence[]>>;
  addTimelineTask: (task: { sequenceId: string; sceneName: string; name: string; dept: 'STB' | 'LO' | 'ANIM' | 'COMP' | 'COLOR'; durationDays: number; startDayOffset: number; status: CutStatus; progressPercent: number }) => void;
  isAddTaskModalOpen: boolean;
  setIsAddTaskModalOpen: (open: boolean) => void;

  // Google Sheets Sync
  sheetsConfig: GoogleSheetsConfig;
  setSheetsConfig: React.Dispatch<React.SetStateAction<GoogleSheetsConfig>>;
  triggerManualSync: (config?: Partial<GoogleSheetsConfig>) => Promise<void>;
  toggleAutoSync: () => void;
  updateSheetsConfig: (newConfig: Partial<GoogleSheetsConfig>) => void;

  // Real-time Notifications & Audit
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  auditLogs: AuditLog[];
  simulateLiveTeamActivity: () => void;
  isSimulatingLive: boolean;
  toggleLiveSimulation: () => void;
  latestToast: NotificationItem | null;
  clearLatestToast: () => void;
  activeToast: NotificationItem | null;
  dismissToast: () => void;

  // Modals & Panels
  isAddCutModalOpen: boolean;
  setIsAddCutModalOpen: (open: boolean) => void;
  isSheetsModalOpen: boolean;
  setIsSheetsModalOpen: (open: boolean) => void;
  isAuditModalOpen: boolean;
  setIsAuditModalOpen: (open: boolean) => void;
  isFilterDrawerOpen: boolean;
  setIsFilterDrawerOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  isSupportModalOpen: boolean;
  setIsSupportModalOpen: (open: boolean) => void;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;

  // Filtered Cuts Helper
  filteredCuts: ProductionCut[];
}

const ProductionContext = createContext<ProductionContextType | undefined>(undefined);

export const ProductionProvider: React.FC<{ children: ReactNode; sharedWorkspace?: WorkspaceSnapshot }> = ({ children, sharedWorkspace }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('Dashboard');
  const [isDark, setIsDark] = useState<boolean>(true);

  // Terminology Config with Local Storage Persistence
  const [terminology, setTerminologyState] = useState<TerminologyConfig>(() => {
    try {
      const saved = localStorage.getItem('ryuzy_terminology');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { unit: 'Cut', group: 'Sequence' };
  });

  const setTerminology = useCallback((config: TerminologyConfig) => {
    setTerminologyState(config);
    try {
      localStorage.setItem('ryuzy_terminology', JSON.stringify(config));
    } catch (e) {}
  }, []);

  const updateTerminology = useCallback((unit?: UnitNaming, group?: GroupNaming) => {
    setTerminologyState(prev => {
      const updated: TerminologyConfig = {
        unit: unit || prev.unit,
        group: group || prev.group,
      };
      try {
        localStorage.setItem('ryuzy_terminology', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  const getUnitLabel = useCallback((plural: boolean = false) => {
    const u = terminology.unit || 'Cut';
    if (u === 'Cut') return plural ? 'Cuts' : 'Cut';
    if (u === 'Shot') return plural ? 'Shots' : 'Shot';
    if (u === 'Scene') return plural ? 'Scenes' : 'Scene';
    if (u === 'Section') return plural ? 'Sections' : 'Section';
    return plural ? `${u}s` : u;
  }, [terminology.unit]);

  const getGroupLabel = useCallback((plural: boolean = false) => {
    const g = terminology.group || 'Sequence';
    if (g === 'Sequence') return plural ? 'Sequences' : 'Sequence';
    if (g === 'Section') return plural ? 'Sections' : 'Section';
    if (g === 'Batch') return plural ? 'Batches' : 'Batch';
    if (g === 'Act') return plural ? 'Acts' : 'Act';
    return plural ? `${g}s` : g;
  }, [terminology.group]);

  // Sound & Desktop Notification Preferences
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('ryuzy_sound_enabled');
      return saved !== null ? saved === 'true' : true;
    } catch (e) {
      return true;
    }
  });

  const toggleSound = useCallback(() => {
    setIsSoundEnabled(prev => {
      const next = !prev;
      try {
        localStorage.setItem('ryuzy_sound_enabled', String(next));
      } catch (e) {}
      return next;
    });
  }, []);

  const [isDesktopNotifEnabled, setIsDesktopNotifEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission === 'granted';
    }
    return false;
  });

  const requestDesktopNotif = useCallback(async () => {
    const granted = await requestDesktopNotificationPermission();
    setIsDesktopNotifEnabled(granted);
    return granted;
  }, []);

  // Track recently updated cut IDs for real-time visual pulse/glow
  const [recentlyUpdatedCutIds, setRecentlyUpdatedCutIds] = useState<Record<string, number>>({});

  // Cleanup old updated cuts after 12 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setRecentlyUpdatedCutIds(prev => {
        let changed = false;
        const next = { ...prev };
        Object.entries(next).forEach(([id, timestamp]) => {
          if (now - Number(timestamp) > 12000) {
            delete next[id];
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Projects, episodes, and cuts share one persisted snapshot.
  const [savedWorkspace] = useState(() => {
    if (sharedWorkspace) return sharedWorkspace.data as WorkspaceData & { projectId?: string; episodeId?: string };
    try {
      const saved = JSON.parse(localStorage.getItem('ryuzy_workspace_v1') || 'null');
      if (Array.isArray(saved?.projects) && saved.projects.length &&
          Array.isArray(saved.episodes) && Array.isArray(saved.cuts)) return saved;
    } catch (error) {
      console.warn('Could not read the saved production workspace.', error);
    }
    return null;
  });
  const [projects, setProjects] = useState<Project[]>(savedWorkspace?.projects ?? initialProjects);
  const [currentProject, setCurrentProjectState] = useState<Project>(
    () => projects.find(project => project.id === savedWorkspace?.projectId) ?? projects[0]
  );
  const [episodes, setEpisodes] = useState<Episode[]>(savedWorkspace?.episodes ?? initialEpisodes);
  const [currentEpisode, setCurrentEpisodeState] = useState<string>(
    savedWorkspace?.episodeId ?? currentProject.currentEpisodeId
  );

  // Modals for creation
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState<boolean>(false);
  const [isNewEpisodeModalOpen, setIsNewEpisodeModalOpen] = useState<boolean>(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState<boolean>(false);

  const [cuts, setCuts] = useState<ProductionCut[]>(() =>
    savedWorkspace?.cuts ?? initialCuts.map(c => ({
      ...c,
      comments: c.comments || [],
      versions: c.versions || [],
      timecodeAnnotations: c.timecodeAnnotations || [],
    }))
  );
  const [artists, setArtists] = useState<Artist[]>(savedWorkspace?.artists ?? initialArtists);
  const [selectedCutIds, setSelectedCutIds] = useState<string[]>([]);
  const [selectedCutForDetail, setSelectedCutForDetail] = useState<ProductionCut | null>(null);

  const [timelineData, setTimelineData] = useState<TimelineSequence[]>(savedWorkspace?.timeline ?? initialTimelineData);
  const [sheetsConfig, setSheetsConfig] = useState<GoogleSheetsConfig>(initialGoogleSheetsConfig);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(savedWorkspace?.auditLogs ?? initialAuditLogs);
  const sharedData = React.useMemo(() => ({
    projects, episodes, cuts, artists, timeline: timelineData, auditLogs,
  }), [projects, episodes, cuts, artists, timelineData, auditLogs]);

  const teamSync = useTeamSync(sharedWorkspace, sharedData, data => {
    const nextProject = data.projects.find(project => project.id === currentProject.id) ?? data.projects[0];
    setProjects(data.projects);
    setEpisodes(data.episodes);
    setCuts(data.cuts);
    setArtists(data.artists);
    setTimelineData(data.timeline);
    setAuditLogs(data.auditLogs);
    setCurrentProjectState(nextProject);
    if (!data.episodes.some(episode => episode.projectId === nextProject.id && episode.id === currentEpisode)) {
      setCurrentEpisodeState(nextProject.currentEpisodeId);
    }
    setSelectedCutForDetail(selected => selected ? data.cuts.find(cut => cut.id === selected.id) ?? null : null);
  });

  const [isSimulatingLive, setIsSimulatingLive] = useState<boolean>(false);
  const [latestToast, setLatestToast] = useState<NotificationItem | null>(null);

  const [workspaceSaveFailed, setWorkspaceSaveFailed] = useState(false);
  useEffect(() => {
    if (sharedWorkspace) return;
    try {
      localStorage.setItem('ryuzy_workspace_v1', JSON.stringify({
        ...sharedData, projectId: currentProject.id, episodeId: currentEpisode,
      }));
      setWorkspaceSaveFailed(false);
    } catch {
      setWorkspaceSaveFailed(true);
    }
  }, [sharedWorkspace, sharedData, currentProject.id, currentEpisode]);

  const [selectedApprovalCutId, setSelectedApprovalCutId] = useState<string | null>(null);

  // Other Modals
  const [isAddCutModalOpen, setIsAddCutModalOpen] = useState<boolean>(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState<boolean>(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);


  // Filters
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    sequence: 'All',
    department: 'All',
    status: 'All',
    grade: 'All',
    animator: 'All',
  });

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      sequence: 'All',
      department: 'All',
      status: 'All',
      grade: 'All',
      animator: 'All',
    });
  }, []);

  // Sync HTML dark class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  // Notifications
  const unreadCount = notifications.filter(n => !n.read).length;

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearLatestToast = useCallback(() => {
    setLatestToast(null);
  }, []);

  // Add Log & Notification helper
  const addAuditAndNotification = useCallback((
    action: string,
    target: string,
    detail: string,
    user: string,
    type: 'status' | 'assign' | 'sync' | 'approval' | 'comment' | 'create',
    notifType: 'approval' | 'revision' | 'sync' | 'assignment' | 'upload' | 'comment',
    previousValue?: string,
    newValue?: string,
    cutId?: string
  ) => {
    const newLog: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timeAgo: 'Just now',
      user,
      action,
      target,
      detail,
      type,
      previousValue,
      newValue,
    };

    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: action,
      message: `${target}: ${detail}`,
      timeAgo: 'Just now',
      timestamp: new Date().toISOString(),
      type: notifType,
      cutId,
      read: false,
      author: user,
    };

    setAuditLogs(prev => [newLog, ...prev]);
    setNotifications(prev => [newNotif, ...prev]);
    setLatestToast(newNotif);
  }, []);

  const uploadVideoToCut = useCallback((
    cutId: string, 
    videoData: { 
      videoUrl: string; 
      youtubeVideoId?: string; 
      title: string; 
      notes?: string; 
      fileSize?: string; 
      uploader?: string; 
      privacyStatus?: 'unlisted' | 'private' | 'public';
      statusChange?: CutStatus;
    }
  ) => {
    setCuts(prev => prev.map(cut => {
      if (cut.id !== cutId) return cut;
      
      const latestNumber = Math.max(0, ...[cut.version, ...(cut.versions || []).map(version => version.version)]
        .map(version => Number(version.match(/^v(\d+)$/i)?.[1]) || 0));
      const newVersionCode = `v${String(latestNumber + 1).padStart(3, '0')}`;
      const history = [...(cut.versions || [])];
      const previousIndex = history.findIndex(version => version.version === cut.version);
      if (cut.videoUrl && previousIndex >= 0) {
        history[previousIndex] = { ...history[previousIndex], previewUrl: cut.videoUrl };
      } else if (cut.videoUrl) {
        history.unshift({
          version: cut.version, previewUrl: cut.videoUrl, uploadedAt: cut.updatedAt,
          uploader: cut.lastModifiedBy || 'Studio', fileSize: '', notes: '',
        });
      }
      const newVersion = {
        version: newVersionCode,
        uploadedAt: new Date().toISOString(),
        uploader: videoData.uploader || 'You',
        fileSize: videoData.fileSize || '',
        previewUrl: videoData.videoUrl,
        notes: videoData.notes || videoData.title || 'New video version uploaded for review.',
      };

      const updatedCut: ProductionCut = {
        ...cut,
        videoUrl: videoData.videoUrl,
        youtubeVideoId: videoData.youtubeVideoId,
        youtubePrivacyStatus: videoData.privacyStatus,
        version: newVersionCode,
        updatedAt: 'Just now',
        lastModifiedBy: videoData.uploader || 'You',
        versions: [newVersion, ...history],
        approvalStatus: 'Pending',
        workflowStatus: 'Approval',
        reviewStatus: 'Ready for Review',
        timecodeAnnotations: cut.timecodeAnnotations?.map(annotation => ({
          ...annotation, version: annotation.version ?? cut.version,
        })),
        stages: videoData.statusChange ? {
          ...cut.stages,
          compositing: videoData.statusChange,
        } : cut.stages,
      };

      if (selectedCutForDetail?.id === cutId) {
        setSelectedCutForDetail(updatedCut);
      }

      return updatedCut;
    }));

    const targetCut = cuts.find(c => c.id === cutId);
    const cutCode = targetCut?.code || cutId;

    addAuditAndNotification(
      'Video submitted for review',
      cutCode,
      `Submitted ${videoData.title} for review`,
      videoData.uploader || 'You',
      'create',
      'upload',
      undefined,
      videoData.youtubeVideoId || 'Video Link',
      cutId
    );

    if (isSoundEnabled) {
      playLiveSheetUpdateChime(true);
    }
  }, [cuts, selectedCutForDetail, addAuditAndNotification, isSoundEnabled]);

  const addTimecodeAnnotation = useCallback((
    cutId: string, 
    annotation: Omit<TimecodeAnnotation, 'id' | 'createdAt'>
  ) => {
    const newAnn: TimecodeAnnotation = {
      ...annotation,
      id: `ann_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };

    setCuts(prev => prev.map(cut => {
      if (cut.id !== cutId) return cut;
      const updated = {
        ...cut,
        timecodeAnnotations: [...(cut.timecodeAnnotations || []), newAnn],
      };
      if (selectedCutForDetail?.id === cutId) {
        setSelectedCutForDetail(updated);
      }
      return updated;
    }));

    addAuditAndNotification(
      `Annotation: ${annotation.tag || 'Comment'} [${annotation.timecode}]`,
      cutId,
      `"${annotation.text.substring(0, 35)}..."`,
      annotation.author,
      'comment',
      annotation.tag === 'Fix' ? 'revision' : 'comment',
      undefined,
      annotation.timecode,
      cutId
    );

    if (isSoundEnabled) {
      if (annotation.tag === 'Fix') playAlertChime(true);
      else playLiveSheetUpdateChime(true);
    }
  }, [selectedCutForDetail, addAuditAndNotification, isSoundEnabled]);

  const resolveTimecodeAnnotation = useCallback((cutId: string, annotationId: string) => {
    setCuts(prev => prev.map(cut => {
      if (cut.id !== cutId) return cut;
      const updatedAnnotations = (cut.timecodeAnnotations || []).map(ann => {
        if (ann.id === annotationId) return { ...ann, resolved: !ann.resolved };
        return ann;
      });
      const updated = { ...cut, timecodeAnnotations: updatedAnnotations };
      if (selectedCutForDetail?.id === cutId) {
        setSelectedCutForDetail(updated);
      }
      return updated;
    }));
  }, [selectedCutForDetail]);

  const deleteTimecodeAnnotation = useCallback((cutId: string, annotationId: string) => {
    setCuts(prev => prev.map(cut => {
      if (cut.id !== cutId) return cut;
      const updatedAnnotations = (cut.timecodeAnnotations || []).filter(ann => ann.id !== annotationId);
      const updated = { ...cut, timecodeAnnotations: updatedAnnotations };
      if (selectedCutForDetail?.id === cutId) {
        setSelectedCutForDetail(updated);
      }
      return updated;
    }));
  }, [selectedCutForDetail]);

  const setCurrentProject = useCallback((project: Project) => {
    setCurrentProjectState(project);
    const defaultEpisode = episodes.find(episode =>
      episode.projectId === project.id && episode.id === project.currentEpisodeId
    ) ?? episodes.find(episode => episode.projectId === project.id);
    setCurrentEpisodeState(defaultEpisode?.id ?? project.currentEpisodeId);
    setSelectedCutIds([]);
    setSelectedCutForDetail(null);
    setSelectedApprovalCutId(null);
  }, [episodes]);

  // Switch Episode with synchronized sheet tab & notification
  const setCurrentEpisode = useCallback((epId: string) => {
    setCurrentEpisodeState(epId);
    setSelectedCutIds([]); // clear bulk selections when switching episodes
    
    const epObj = episodes.find(e => e.id === epId && e.projectId === currentProject.id);
    const epTitle = epObj ? `${epId} - ${epObj.title}` : epId;

    // Update sheets config worksheet name to match
    setSheetsConfig(prev => ({
      ...prev,
      worksheetName: epId,
      lastSynced: 'Just now',
    }));

    addAuditAndNotification(
      'Switched Episode',
      epTitle,
      `Loaded cuts and pipeline status for ${epId}`,
      'You',
      'create',
      'sync'
    );
  }, [episodes, currentProject.id, addAuditAndNotification]);

  // Add new Project
  const addProject = useCallback((newProj: Partial<Project>) => {
    const proj: Project = {
      id: `proj_${Date.now()}`,
      name: newProj.name || 'Untitled Anime Project',
      code: newProj.code || 'PRJ-2026',
      format: newProj.format || 'TV Anime Series',
      fps: newProj.fps || 24,
      resolution: newProj.resolution || '4K (3840x2160)',
      director: newProj.director || 'K. Tanaka',
      totalEpisodes: newProj.totalEpisodes || 12,
      currentEpisodeId: 'Episode 01',
      status: newProj.status || 'In Production',
      description: newProj.description || 'New studio production pipeline.',
    };

    setProjects(prev => [proj, ...prev]);
    setCurrentProjectState(proj);

    // Also create initial Episode 01 for this project
    const firstEp: Episode = {
      id: 'Episode 01',
      projectId: proj.id,
      number: 1,
      title: `${proj.name} - Episode 01`,
      code: 'EP01',
      status: 'In Production (0% Done)',
      director: proj.director,
      targetAirDate: 'Nov 2026',
      totalCutsPlanned: 300,
      worksheetName: 'Episode 01',
      description: `Opening episode for ${proj.name}.`,
    };

    setEpisodes(prev => [firstEp, ...prev.filter(e => !(e.id === firstEp.id && e.projectId === proj.id))]);
    setCurrentEpisodeState('Episode 01');

    addAuditAndNotification(
      'New Project Created',
      proj.name,
      `Format: ${proj.format} (${proj.fps} FPS, ${proj.totalEpisodes} Episodes)`,
      'You',
      'create',
      'upload'
    );
  }, [addAuditAndNotification]);

  // Add new Episode
  const addEpisode = useCallback((newEp: Partial<Episode>) => {
    const existingInProj = episodes.filter(e => e.projectId === currentProject.id);
    const epNum = newEp.number || existingInProj.length + 1;
    const epId = newEp.id || `Episode ${String(epNum).padStart(2, '0')}`;
    const ep: Episode = {
      id: epId,
      projectId: currentProject.id,
      number: epNum,
      title: newEp.title || `Episode ${epNum}`,
      code: newEp.code || `EP${String(epNum).padStart(2, '0')}`,
      status: newEp.status || 'In Production (0% Done)',
      director: newEp.director || currentProject.director,
      targetAirDate: newEp.targetAirDate || 'Nov 2026',
      totalCutsPlanned: newEp.totalCutsPlanned || 300,
      worksheetName: epId,
      description: newEp.description || `Episode ${epNum} production timeline.`,
    };

    setEpisodes(prev => [...prev.filter(e => !(e.id === epId && e.projectId === currentProject.id)), ep]);
    setCurrentEpisodeState(epId);

    addAuditAndNotification(
      'New Episode Registered',
      epId,
      `"${ep.title}" (${ep.totalCutsPlanned} planned cuts, Director: ${ep.director})`,
      'You',
      'create',
      'upload'
    );
  }, [episodes.length, currentProject, addAuditAndNotification]);

  // Add Timeline Task
  const addTimelineTask = useCallback((taskData: {
    sequenceId: string;
    sceneName: string;
    name: string;
    dept: 'STB' | 'LO' | 'ANIM' | 'COMP' | 'COLOR';
    durationDays: number;
    startDayOffset: number;
    status: CutStatus;
    progressPercent: number;
  }) => {
    setTimelineData(prev => {
      return prev.map(seq => {
        if (seq.id !== taskData.sequenceId) return seq;
        
        let sceneExists = seq.scenes.find(sc => sc.name === taskData.sceneName);
        let updatedScenes = [...seq.scenes];

        const newTask = {
          id: `st_${Date.now()}`,
          name: taskData.name,
          dept: taskData.dept,
          status: taskData.status,
          startDayOffset: taskData.startDayOffset,
          durationDays: taskData.durationDays,
          progressPercent: taskData.progressPercent,
        };

        if (sceneExists) {
          updatedScenes = updatedScenes.map(sc => {
            if (sc.name !== taskData.sceneName) return sc;
            return {
              ...sc,
              subtasks: [...sc.subtasks, newTask],
            };
          });
        } else {
          updatedScenes.push({
            id: `sc_${Date.now()}`,
            name: taskData.sceneName,
            durationFrames: 240,
            subtasks: [newTask],
          });
        }

        return {
          ...seq,
          isExpanded: true,
          scenes: updatedScenes,
        };
      });
    });

    addAuditAndNotification(
      'Timeline Task Added',
      taskData.name,
      `Added to ${taskData.sceneName} [${taskData.dept}]`,
      'You',
      'create',
      'upload'
    );
  }, [addAuditAndNotification]);

  // Selection
  const toggleSelectCut = useCallback((id: string) => {
    setSelectedCutIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  }, []);

  const selectAllCuts = useCallback((select: boolean) => {
    if (select) {
      const currentEpCuts = cuts.filter(c => !c.episodeId || c.episodeId === currentEpisode);
      setSelectedCutIds(currentEpCuts.map(c => c.id));
    } else {
      setSelectedCutIds([]);
    }
  }, [cuts, currentEpisode]);

  // Cut State Mutations
  const updateCutStatus = useCallback((
    cutId: string, 
    stageKey: keyof ProductionCut['stages'], 
    newStatus: CutStatus
  ) => {
    setCuts(prev => prev.map(cut => {
      if (cut.id !== cutId) return cut;
      const prevStatus = cut.stages[stageKey];
      const updatedStages = { ...cut.stages, [stageKey]: newStatus };
      
      let newApproval = cut.approvalStatus;
      if (newStatus === 'Done' && stageKey === 'compositing') {
        newApproval = 'Approved';
      } else if (newStatus === 'Revision') {
        newApproval = 'Revision';
      }

      const updatedCut: ProductionCut = {
        ...cut,
        stages: updatedStages,
        approvalStatus: newApproval,
        workflowStatus: newApproval === 'Approved' ? 'Done' :
          newApproval === 'Revision' ? 'Revision' : newApproval === 'Pending' ? 'Approval' : undefined,
        reviewStatus: newApproval === 'Not Requested' ? undefined : newApproval,
        updatedAt: 'Just now',
        lastModifiedBy: 'You',
      };

      if (selectedCutForDetail?.id === cutId) {
        setSelectedCutForDetail(updatedCut);
      }

      addAuditAndNotification(
        `Stage Updated: ${stageKey}`,
        cut.code,
        `${prevStatus} → ${newStatus}`,
        'You',
        'status',
        newStatus === 'Revision' ? 'revision' : newStatus === 'Done' ? 'approval' : 'assignment',
        prevStatus,
        newStatus,
        cut.id
      );

      return updatedCut;
    }));
  }, [selectedCutForDetail, addAuditAndNotification]);

  const moveCut = useCallback((cutId: string, status: CutStatus, note?: string) => {
    const cut = cuts.find(item => item.id === cutId);
    if (!cut) return;
    const approvalStatus = status === 'Done' ? 'Approved' :
      status === 'Revision' ? 'Revision' : status === 'Approval' ? 'Pending' : 'Not Requested';
    setCuts(previous => previous.map(item => item.id === cutId ? {
      ...item,
      workflowStatus: status,
      approvalStatus,
      reviewStatus: approvalStatus === 'Not Requested' ? undefined : approvalStatus,
      updatedAt: new Date().toISOString(),
    } : item));
    addAuditAndNotification('Workflow updated', cut.code, note || `Moved to ${status}`, 'You',
      'status', status === 'Revision' ? 'revision' : 'approval', cut.workflowStatus, status, cutId);
  }, [cuts, addAuditAndNotification]);

  const updateApprovalStatus = useCallback((
    cutId: string, 
    newApproval: 'Approved' | 'Pending' | 'Revision' | 'Not Requested',
    note?: string
  ) => {
    setCuts(prev => prev.map(cut => {
      if (cut.id !== cutId) return cut;
      const prevApproval = cut.approvalStatus;
      
      const newComment = note ? {
        id: `com_${Date.now()}`,
        author: 'Director',
        timestamp: 'Just now',
        timecode: '00:01',
        frameNumber: 24,
        text: note,
        resolved: newApproval === 'Approved',
        statusChange: (newApproval === 'Approved' ? 'Done' : 'Revision') as CutStatus,
      } : undefined;

      const updatedCut: ProductionCut = {
        ...cut,
        approvalStatus: newApproval,
        workflowStatus: newApproval === 'Approved' ? 'Done' :
          newApproval === 'Revision' ? 'Revision' : newApproval === 'Pending' ? 'Approval' : undefined,
        reviewStatus: newApproval === 'Not Requested' ? undefined : newApproval,
        updatedAt: 'Just now',
        lastModifiedBy: 'Director',
        comments: newComment ? [...(cut.comments || []), newComment] : (cut.comments || []),
      };

      if (selectedCutForDetail?.id === cutId) {
        setSelectedCutForDetail(updatedCut);
      }

      addAuditAndNotification(
        `Approval: ${newApproval}`,
        cut.code,
        note || `Status changed from ${prevApproval} to ${newApproval}`,
        'Director',
        'approval',
        newApproval === 'Revision' ? 'revision' : 'approval',
        prevApproval,
        newApproval,
        cut.id
      );

      return updatedCut;
    }));
  }, [selectedCutForDetail, addAuditAndNotification]);

  const addCut = useCallback((newCutData: Partial<ProductionCut>) => {
    const cutCount = cuts.length + 1;
    const padNumber = String(cutCount).padStart(3, '0');
    const fullPad = String(cutCount).padStart(6, '0');
    
    const cut: ProductionCut = {
      id: `cut_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      projectId: currentProject.id,
      episodeId: newCutData.episodeId || currentEpisode,
      code: newCutData.code || `CUT-${padNumber}`,
      fullCode: newCutData.fullCode || `PJTK_8002_08C_${fullPad}`,
      sequenceId: newCutData.sequenceId || 'SEQ_01',
      sequenceName: newCutData.sequenceName || 'SEQUENCE 01 - INTRODUCTION',
      sceneCode: newCutData.sceneCode || 'Sc01',
      durationSec: newCutData.durationSec || 3.0,
      durationFrames: Math.round((newCutData.durationSec || 3.0) * 24),
      grade: newCutData.grade || 'A',
      priority: newCutData.priority || 'Medium',
      animatorId: newCutData.animatorId || '',
      animatorName: newCutData.animatorName || 'Unassigned',
      animatorInitials: newCutData.animatorInitials || '?',
      stages: newCutData.stages || {
        keyAnim: 'WIP',
        inBetween: 'Waiting',
        cleanup: 'Waiting',
        color: 'Waiting',
        compositing: 'Waiting',
      },
      approvalStatus: newCutData.approvalStatus || 'Pending',
      version: newCutData.version || 'v001',
      notes: newCutData.notes || 'Newly registered production cut.',
      character: newCutData.character || 'Ren',
      location: newCutData.location || 'Scene Set',
      updatedAt: 'Just now',
      lastModifiedBy: 'You',
      comments: newCutData.comments || [],
      versions: newCutData.versions || [
        {
          version: 'v001',
          uploadedAt: 'Just now',
          uploader: 'You',
          fileSize: '32.4 MB',
          previewUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
          notes: 'Initial storyboard & layout pass.',
        }
      ]
    };

    setCuts(prev => [cut, ...prev]);
    addAuditAndNotification(
      'New Cut Added',
      `${cut.code} (${cut.episodeId})`,
      `Registered to ${cut.sequenceName} (${cut.sceneCode})`,
      'You',
      'create',
      'upload',
      undefined,
      cut.code,
      cut.id
    );
  }, [cuts.length, currentProject.id, currentEpisode, addAuditAndNotification]);

  const deleteCut = useCallback((cutId: string) => {
    const target = cuts.find(c => c.id === cutId);
    setCuts(prev => prev.filter(c => c.id !== cutId));
    if (target) {
      addAuditAndNotification(
        'Cut Deleted',
        target.code,
        `Removed from ${target.sequenceName}`,
        'You',
        'create',
        'revision'
      );
    }
  }, [cuts, addAuditAndNotification]);

  const bulkUpdateStatus = useCallback((
    stageKey: keyof ProductionCut['stages'], 
    newStatus: CutStatus
  ) => {
    if (selectedCutIds.length === 0) return;
    setCuts(prev => prev.map(cut => {
      if (!selectedCutIds.includes(cut.id)) return cut;
      return {
        ...cut,
        stages: { ...cut.stages, [stageKey]: newStatus },
        updatedAt: 'Just now',
      };
    }));

    addAuditAndNotification(
      'Bulk Stage Update',
      `${selectedCutIds.length} Cuts`,
      `Updated ${stageKey} stage to ${newStatus}`,
      'You',
      'status',
      'approval'
    );
  }, [selectedCutIds, addAuditAndNotification]);

  const bulkAssignArtist = useCallback((artistId: string) => {
    const artist = artists.find(a => a.id === artistId);
    if (!artist || selectedCutIds.length === 0) return;

    setCuts(prev => prev.map(cut => {
      if (!selectedCutIds.includes(cut.id)) return cut;
      return {
        ...cut,
        animatorId: artist.id,
        animatorName: artist.name,
        animatorInitials: artist.initials,
        updatedAt: 'Just now',
      };
    }));

    addAuditAndNotification(
      'Bulk Assignment',
      `${selectedCutIds.length} Cuts`,
      `Assigned to ${artist.name} (${artist.department})`,
      'You',
      'assign',
      'assignment'
    );
  }, [artists, selectedCutIds, addAuditAndNotification]);

  const addCommentToCut = useCallback((
    cutId: string, 
    text: string, 
    timecode: string = '00:02', 
    frame: number = 48
  ) => {
    setCuts(prev => prev.map(cut => {
      if (cut.id !== cutId) return cut;
      const newComment = {
        id: `com_${Date.now()}`,
        author: 'You (Director)',
        timestamp: 'Just now',
        timecode,
        frameNumber: frame,
        text,
        resolved: false,
      };
      const updated = {
        ...cut,
        comments: [...(cut.comments || []), newComment],
      };
      if (selectedCutForDetail?.id === cutId) {
        setSelectedCutForDetail(updated);
      }
      return updated;
    }));

    addAuditAndNotification(
      'Review Note Added',
      cutId,
      `"${text.substring(0, 35)}..."`,
      'You',
      'comment',
      'comment',
      undefined,
      undefined,
      cutId
    );
  }, [selectedCutForDetail, addAuditAndNotification]);

  // Google Sheets Integration & Real-Time Diffing
  const isInitialSyncDone = useRef(false);
  const cutsRef = useRef<ProductionCut[]>(cuts);
  useEffect(() => {
    cutsRef.current = cuts;
  }, [cuts]);

  const syncWithGoogleSheet = useCallback(async (isManual: boolean = false, override?: Partial<GoogleSheetsConfig>) => {
    const spreadsheetId = override?.spreadsheetId ?? sheetsConfig.spreadsheetId;
    const worksheetName = override?.worksheetName ?? sheetsConfig.worksheetName;
    if (!spreadsheetId) return;
    try {
      setSheetsConfig(prev => ({ ...prev, syncStatus: 'Syncing' }));

      const result = await fetchLiveGoogleSheetData(
        spreadsheetId,
        worksheetName
      );

      if (result && result.cuts && result.cuts.length > 0) {
        // Detect diffs if this is a subsequent sync or if changes exist
        if (isInitialSyncDone.current && cutsRef.current.length > 0) {
          const diffs = detectGoogleSheetChanges(cutsRef.current, result.cuts);
          
          if (diffs.length > 0) {
            const newlyUpdatedIds: Record<string, number> = {};
            const nowTime = Date.now();

            // Process each individual diff into notifications & audit history
            diffs.forEach(diff => {
              newlyUpdatedIds[diff.cutId] = nowTime;
              newlyUpdatedIds[diff.cutCode] = nowTime;

              const newLog: AuditLog = {
                id: `log_sheet_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                timeAgo: 'Just now',
                user: diff.author,
                action: diff.title,
                target: diff.cutCode,
                detail: diff.detail,
                type: diff.type === 'stage_status' ? 'status' : diff.type === 'approval' ? 'approval' : diff.type === 'artist_assigned' ? 'assign' : 'sync',
                previousValue: diff.oldValue,
                newValue: diff.newValue,
              };

              const newNotif: NotificationItem = {
                id: `notif_sheet_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                title: diff.title,
                message: diff.detail,
                timeAgo: 'Just now',
                timestamp: new Date().toISOString(),
                type: diff.notificationType,
                cutId: diff.cutId,
                read: false,
                author: diff.author,
              };

              setAuditLogs(prev => [newLog, ...prev.slice(0, 199)]);
              setNotifications(prev => [newNotif, ...prev.slice(0, 99)]);
            });

            // Mark recently updated cuts for highlight glow
            setRecentlyUpdatedCutIds(prev => ({ ...prev, ...newlyUpdatedIds }));

            // Trigger Audio Chime
            const hasUrgent = diffs.some(d => d.severity === 'urgent');
            const hasApproval = diffs.some(d => d.severity === 'approval');
            if (hasUrgent) {
              playAlertChime(isSoundEnabled);
            } else if (hasApproval) {
              playApprovalChime(isSoundEnabled);
            } else {
              playLiveSheetUpdateChime(isSoundEnabled);
            }

            // Trigger Desktop Notification if permitted
            if (isDesktopNotifEnabled) {
              if (diffs.length === 1) {
                showDesktopNotification(diffs[0].title, { body: diffs[0].detail });
              } else {
                showDesktopNotification(`⚡ Live Google Sheet Sync (${diffs.length} updates)`, {
                  body: diffs.slice(0, 3).map(d => `${d.cutCode}: ${d.title}`).join('\n')
                });
              }
            }

            // Trigger interactive UI toast
            const toastNotif: NotificationItem = diffs.length === 1 ? {
              id: `toast_${Date.now()}`,
              title: diffs[0].title,
              message: diffs[0].detail,
              timeAgo: 'Just now',
              timestamp: new Date().toISOString(),
              type: diffs[0].notificationType,
              cutId: diffs[0].cutId,
              read: false,
              author: diffs[0].author,
            } : {
              id: `toast_${Date.now()}`,
              title: `⚡ Live Sheet Sync: ${diffs.length} ${getUnitLabel(true)} Updated`,
              message: `Real-time updates detected in Google Sheets for ${diffs.slice(0, 3).map(d => d.cutCode).join(', ')}${diffs.length > 3 ? ` and ${diffs.length - 3} more` : ''}.`,
              timeAgo: 'Just now',
              timestamp: new Date().toISOString(),
              type: 'sync',
              read: false,
              author: 'Google Sheets Live Monitor',
            };

            setLatestToast(toastNotif);
          }
        }

        // Apply updated data immediately to state (no page reload required!)
        setCuts(previous => {
          const existing = new Map(previous.map(cut => [cut.id, cut]));
          const imported = result.cuts.map(cut => {
            const local = existing.get(cut.id);
            if (!local) return { ...cut, projectId: 'proj_sjhm' };
            existing.delete(cut.id);
            return {
              ...local,
              ...cut,
              projectId: local.projectId ?? 'proj_sjhm',
              approvalStatus: local.workflowStatus ? local.approvalStatus : cut.approvalStatus,
              version: local.version,
              videoUrl: local.videoUrl,
              versions: local.versions,
              comments: local.comments,
              timecodeAnnotations: local.timecodeAnnotations,
            };
          });
          return [...imported, ...existing.values()];
        });
        if (result.artists && result.artists.length > 0) {
          setArtists(result.artists);
        }
        if (result.timeline && result.timeline.length > 0) {
          setTimelineData(result.timeline);
        }

        setSheetsConfig(prev => ({
          ...prev,
          isConnected: true,
          syncStatus: 'Up to date',
          lastSynced: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          syncCount: prev.syncCount + 1,
        }));

        if (isManual && !isInitialSyncDone.current) {
          addAuditAndNotification(
            'Google Sheets Synced',
            `${result.totalCutsInSheet} Scenes Loaded`,
            `Synchronized live tracking data for SJHM Batch 01 (${result.stats.kpDone} KP Done, ${result.stats.compDone} Comp Done)`,
            'System Sync',
            'sync',
            'sync'
          );
        }
      }
    } catch (err: any) {
      console.warn('Google Sheets live sync warning (using cache fallback):', err);
      setSheetsConfig(prev => ({
        ...prev,
        syncStatus: 'Offline',
      }));
    }
  }, [
    sheetsConfig.spreadsheetId, 
    sheetsConfig.worksheetName, 
    isSoundEnabled, 
    isDesktopNotifEnabled, 
    getUnitLabel, 
    addAuditAndNotification
  ]);

  // Initial Sync on component mount
  useEffect(() => {
    if (sheetsConfig.autoSync && !isInitialSyncDone.current) {
      syncWithGoogleSheet(true).then(() => {
        isInitialSyncDone.current = true;
      });
    }
  }, [sheetsConfig.autoSync, syncWithGoogleSheet]);

  // Periodic Auto-Sync (monitoring Google Sheets at configured interval)
  useEffect(() => {
    if (!sheetsConfig.autoSync) return;
    const intervalTime = Math.max(5, sheetsConfig.syncIntervalSec || 15) * 1000;
    const interval = setInterval(() => {
      syncWithGoogleSheet(false);
    }, intervalTime);
    return () => clearInterval(interval);
  }, [sheetsConfig.autoSync, sheetsConfig.syncIntervalSec, syncWithGoogleSheet]);

  const updateSheetsConfig = useCallback((newConfig: Partial<GoogleSheetsConfig>) => {
    setSheetsConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  const toggleAutoSync = useCallback(() => {
    setSheetsConfig(prev => {
      const nextState = !prev.autoSync;
      addAuditAndNotification(
        'Auto-Sync Toggle',
        'Google Sheets',
        `Real-time sheet monitoring set to ${nextState ? `ENABLED (Every ${prev.syncIntervalSec || 15}s)` : 'DISABLED'}`,
        'You',
        'sync',
        'sync'
      );
      return { ...prev, autoSync: nextState };
    });
  }, [addAuditAndNotification]);

  const triggerManualSync = useCallback(async (config?: Partial<GoogleSheetsConfig>) => {
    await syncWithGoogleSheet(true, config);
  }, [syncWithGoogleSheet]);

  // Simulation
  const simulateLiveTeamActivity = useCallback(() => {
    const unit = getUnitLabel();
    const sampleEvents = [
      {
        action: `Uploaded Layout Pass (LO)`,
        target: `${unit.toUpperCase()}-015`,
        detail: 'Sarah Y. uploaded v002 for Key Animation preview',
        user: 'Sarah Y.',
        type: 'upload' as const,
      },
      {
        action: 'In-Between Approved',
        target: `${unit.toUpperCase()}-004`,
        detail: 'A. Kim marked In-Between complete (48 frames)',
        user: 'A. Kim',
        type: 'approval' as const,
      },
      {
        action: 'Colorist Revision Note',
        target: `${unit.toUpperCase()}-002`,
        detail: 'Angga R. updated palette for Gauntlet Glow',
        user: 'Angga R.',
        type: 'revision' as const,
      },
      {
        action: 'Compositing Render Finalized',
        target: `${unit.toUpperCase()}-008`,
        detail: 'Reza D. exported 4K EXR master render passes',
        user: 'Reza D.',
        type: 'approval' as const,
      }
    ];

    const randomEvent = sampleEvents[Math.floor(Math.random() * sampleEvents.length)];
    addAuditAndNotification(
      randomEvent.action,
      randomEvent.target,
      randomEvent.detail,
      randomEvent.user,
      'status',
      randomEvent.type
    );
    if (isSoundEnabled) {
      if (randomEvent.type === 'revision') playAlertChime(true);
      else if (randomEvent.type === 'approval') playApprovalChime(true);
      else playLiveSheetUpdateChime(true);
    }
  }, [getUnitLabel, addAuditAndNotification, isSoundEnabled]);

  const toggleLiveSimulation = useCallback(() => {
    setIsSimulatingLive(prev => !prev);
  }, []);

  // Periodic simulated live activity
  useEffect(() => {
    if (!isSimulatingLive) return;
    const interval = setInterval(() => {
      simulateLiveTeamActivity();
    }, 45000);
    return () => clearInterval(interval);
  }, [isSimulatingLive, simulateLiveTeamActivity]);

  const episodeCuts = cuts.filter(cut => {
    const projectId = cut.projectId ?? (cut.episodeId && cut.episodeId !== 'Episode 05' ? 'proj_sjhm' : 'proj_1');
    return projectId === currentProject.id && (cut.episodeId ?? 'Episode 04') === currentEpisode;
  });

  const filteredCuts = episodeCuts.filter(cut => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matchCode = cut.code.toLowerCase().includes(q);
      const matchScene = cut.sceneCode.toLowerCase().includes(q);
      const matchSeq = cut.sequenceName.toLowerCase().includes(q);
      const matchArtist = cut.animatorName.toLowerCase().includes(q);
      const matchChar = (cut.character || '').toLowerCase().includes(q);
      if (!matchCode && !matchScene && !matchSeq && !matchArtist && !matchChar) return false;
    }
    if (filters.sequence !== 'All' && cut.sequenceId !== filters.sequence && cut.sequenceName !== filters.sequence) {
      return false;
    }
    if (filters.grade !== 'All' && cut.grade !== filters.grade) {
      return false;
    }
    if (filters.animator !== 'All' && cut.animatorId !== filters.animator && cut.animatorName !== filters.animator) {
      return false;
    }
    if (filters.status !== 'All') {
      const hasStatus = Object.values(cut.stages).includes(filters.status as CutStatus) || 
                         cut.approvalStatus === filters.status;
      if (!hasStatus) return false;
    }
    return true;
  });

  return (
    <ProductionContext.Provider
      value={{
        isShared: Boolean(sharedWorkspace),
        teamSync,
        terminology,
        setTerminology,
        updateTerminology,
        getUnitLabel,
        getGroupLabel,
        isSoundEnabled,
        toggleSound,
        isDesktopNotifEnabled,
        requestDesktopNotif,
        recentlyUpdatedCutIds,
        projects,
        currentProject,
        setCurrentProject,
        addProject,
        isNewProjectModalOpen,
        setIsNewProjectModalOpen,
        episodes,
        currentEpisode,
        setCurrentEpisode,
        addEpisode,
        isNewEpisodeModalOpen,
        setIsNewEpisodeModalOpen,
        activeTab,
        setActiveTab,
        isDark,
        toggleTheme,
        cuts: episodeCuts, // pass episode cuts as active dataset
        artists,
        selectedCutIds,
        toggleSelectCut,
        selectAllCuts,
        updateCutStatus,
        updateApprovalStatus,
        addCut,
        deleteCut,
        bulkUpdateStatus,
        bulkAssignArtist,
        selectedCutForDetail,
        setSelectedCutForDetail,
        addCommentToCut,
        moveCut,
        uploadVideoToCut,
        addTimecodeAnnotation,
        resolveTimecodeAnnotation,
        deleteTimecodeAnnotation,
        selectedApprovalCutId,
        setSelectedApprovalCutId,
        timelineData,
        setTimelineData,
        addTimelineTask,
        isAddTaskModalOpen,
        setIsAddTaskModalOpen,
        sheetsConfig,
        setSheetsConfig,
        triggerManualSync,
        toggleAutoSync,
        updateSheetsConfig,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        auditLogs,
        simulateLiveTeamActivity,
        isSimulatingLive,
        toggleLiveSimulation,
        latestToast,
        clearLatestToast,
        activeToast: latestToast,
        dismissToast: clearLatestToast,
        isAddCutModalOpen,
        setIsAddCutModalOpen,
        isSheetsModalOpen,
        setIsSheetsModalOpen,
        isAuditModalOpen,
        setIsAuditModalOpen,
        isFilterDrawerOpen,
        setIsFilterDrawerOpen,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        isSupportModalOpen,
        setIsSupportModalOpen,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
        filters,
        setFilters,
        resetFilters,
        filteredCuts,
      }}
    >
      {children}
      {workspaceSaveFailed && <p role="alert" className="fixed inset-x-0 bottom-0 z-[100] bg-red-950 p-3 text-center text-white">
        Browser storage is unavailable. Changes in this session may be lost when the page closes.
      </p>}
    </ProductionContext.Provider>
  );
};

export const useProduction = () => {
  const context = useContext(ProductionContext);
  if (!context) {
    throw new Error('useProduction must be used within a ProductionProvider');
  }
  return context;
};
