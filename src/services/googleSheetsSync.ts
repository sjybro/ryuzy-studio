/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProductionCut, Artist, CutGrade, CutStatus, TimelineSequence } from '../types';


export interface GoogleSheetsSyncResult {
  cuts: ProductionCut[];
  artists: Artist[];
  timeline: TimelineSequence[];
  totalCutsInSheet: number;
  stats: {
    gradeS: number;
    gradeA: number;
    gradeB: number;
    gradeC: number;
    totalSeconds: number;
    kpDone: number;
    ibDone: number;
    compDone: number;
  };
}

// Convert Indonesian / Studio sheet status strings to CutStatus
function normalizeStatus(statusRaw: string): CutStatus {
  const s = (statusRaw || '').trim().toLowerCase();
  if (s.includes('done') || s.includes('checked') || s.includes('selesai') || s.includes('approve')) {
    return 'Done';
  }
  if (s.includes('revisi') || s.includes('revision')) {
    return 'Revision';
  }
  if (s.includes('wip') || s.includes('progress') || s.includes('on progress')) {
    return 'WIP';
  }
  if (s.includes('hold') || s.includes('pending')) {
    return 'Hold';
  }
  if (s.includes('belum') || s.includes('waiting') || s.includes('queue') || !s || s === '-') {
    return 'Waiting';
  }
  return 'Waiting';
}

function normalizeGrade(gradeRaw: string): CutGrade {
  const g = (gradeRaw || '').trim().toUpperCase();
  if (g === 'S' || g === 'GRADE S') return 'S';
  if (g === 'A1') return 'A1';
  if (g === 'A2') return 'A2';
  if (g === 'A' || g === 'GRADE A') return 'A';
  if (g === 'B' || g === 'GRADE B') return 'B';
  if (g === 'C' || g === 'GRADE C') return 'C';
  if (g === 'BG') return 'BG';
  return 'B';
}

// Generate an avatar color or initial
function getInitials(name: string): string {
  if (!name) return '?';
  const clean = name.replace(/\([^)]*\)/g, '').trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.substring(0, 2).toUpperCase();
}

/**
 * Fetch and parse live data from the connected Google Sheet
 */
export async function fetchLiveGoogleSheetData(
  spreadsheetId: string,
  sheetName?: string
): Promise<GoogleSheetsSyncResult> {
  const sheetParam = sheetName ? `&sheet=${encodeURIComponent(sheetName)}` : '';
  const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:json${sheetParam}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch Google Sheet: HTTP ${response.status} - ${response.statusText}`);
  }

  const rawText = await response.text();
  const jsonMatch = rawText.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?/);
  if (!jsonMatch || !jsonMatch[1]) {
    throw new Error('Invalid Google Sheet response format');
  }

  const data = JSON.parse(jsonMatch[1]);
  if (!data.table || !data.table.rows) {
    throw new Error('Google Sheet table data is empty');
  }

  const cuts: ProductionCut[] = [];
  const artistMap = new Map<string, { name: string; dept: 'Key Animation' | 'In-Between' | 'Compositing'; count: number }>();
  let currentBatch = 'Batch 01';

  let totalSeconds = 0;
  let kpDoneCount = 0;
  let ibDoneCount = 0;
  let compDoneCount = 0;

  for (let i = 0; i < data.table.rows.length; i++) {
    const row = data.table.rows[i];
    if (!row.c) continue;
    const vals = row.c.map((cell: any) => cell ? (cell.f || cell.v || '') : '');
    
    const rowText = vals.join(' ');
    if (rowText.toUpperCase().includes('BATCH 02')) currentBatch = 'Batch 02';
    if (rowText.toUpperCase().includes('BATCH 03')) currentBatch = 'Batch 03';

    // Cell mappings based on the Google Sheet structure:
    // cell 1: Scene code (e.g. 001, 002, 008_009, 017A)
    // cell 2: Grade (S, A1, A2, B, C, BG)
    // cell 3: Seconds
    // cell 4: Character (e.g. "Burung, Coro Brewok")
    // cell 5: Props
    // cell 6: Notes
    // cell 7: Keypose Animator
    // cell 8: Keypose Status
    // cell 9: Keypose Delivery Date
    // cell 10: Inbetween Animator
    // cell 11: Inbetween Status
    // cell 12: Inbetween Delivery Date
    // cell 13: Compositing Render Type
    // cell 14: Compositing Status
    // cell 15: Compositing Delivery Date
    // cell 16: File Project / Supervisor

    let sc = vals[1] ? String(vals[1]).trim() : '';
    let gradeRaw = vals[2] ? String(vals[2]).trim() : '';
    let durStr = vals[3] ? String(vals[3]).trim() : '';
    let char = vals[4] ? String(vals[4]).trim() : '';
    let props = vals[5] ? String(vals[5]).trim() : '';
    let notes = vals[6] ? String(vals[6]).trim() : '';
    let kpAnim = vals[7] ? String(vals[7]).trim() : '';
    let kpStatusRaw = vals[8] ? String(vals[8]).trim() : '';
    let kpDate = vals[9] ? String(vals[9]).trim() : '';
    let ibAnim = vals[10] ? String(vals[10]).trim() : '';
    let ibStatusRaw = vals[11] ? String(vals[11]).trim() : '';
    let ibDate = vals[12] ? String(vals[12]).trim() : '';
    let compRender = vals[13] ? String(vals[13]).trim() : '';
    let compStatusRaw = vals[14] ? String(vals[14]).trim() : '';
    let compDate = vals[15] ? String(vals[15]).trim() : '';
    let fileProject = vals[16] ? String(vals[16]).trim() : '';

    // Ignore summary headers at the very top (first 8 rows)
    if (i < 8 && (sc === 'FA' || sc === 'GRADE S' || sc.includes('Jumlah') || gradeRaw.includes('%'))) {
      continue;
    }

    if (!sc && notes.includes('Scene digabung dengan')) {
      sc = '008_009';
    }

    // Must be a valid scene entry
    if (sc && (sc.match(/^[0-9]+[A-Za-z_0-9]*/) || sc.startsWith('SC') || sc.startsWith('CUT') || sc === '008_009' || sc.endsWith('A') || sc.endsWith('B'))) {
      const codePadded = sc.startsWith('CUT-') ? sc : `CUT-${sc.padStart(3, '0')}`;
      const durationSec = parseFloat(durStr) || (gradeRaw === 'BG' ? 1.0 : 3.0);
      const grade = normalizeGrade(gradeRaw);
      const kpStatus = normalizeStatus(kpStatusRaw);
      const ibStatus = normalizeStatus(ibStatusRaw);
      const compStatus = normalizeStatus(compStatusRaw);

      if (kpStatus === 'Done') kpDoneCount++;
      if (ibStatus === 'Done') ibDoneCount++;
      if (compStatus === 'Done') compDoneCount++;
      totalSeconds += durationSec;

      // Track artists
      if (kpAnim && kpAnim !== '-' && kpAnim !== 'Jumlah Scene') {
        const cleanName = kpAnim.trim();
        const prev = artistMap.get(cleanName) || { name: cleanName, dept: 'Key Animation', count: 0 };
        prev.count++;
        artistMap.set(cleanName, prev);
      }
      if (ibAnim && ibAnim !== '-' && ibAnim !== 'Jumlah Scene') {
        const cleanName = ibAnim.trim();
        const prev = artistMap.get(cleanName) || { name: cleanName, dept: 'In-Between', count: 0 };
        prev.count++;
        artistMap.set(cleanName, prev);
      }

      // Determine approval status
      let approvalStatus: 'Approved' | 'Pending' | 'Revision' | 'Not Requested' = 'Pending';
      if (compStatus === 'Done' || (kpStatus === 'Done' && ibStatus === 'Done')) {
        approvalStatus = 'Approved';
      } else if (kpStatus === 'Revision' || ibStatus === 'Revision' || compStatus === 'Revision') {
        approvalStatus = 'Revision';
      }

      const seqNumber = Math.ceil((cuts.length + 1) / 25);
      const seqPad = String(seqNumber).padStart(2, '0');

      cuts.push({
        id: `cut_sheet_${sc.replace(/[^a-zA-Z0-9]/g, '_')}`,
        episodeId: 'Episode 01', // Default synced episode
        code: codePadded,
        fullCode: `SJHM_EP01_SC_${sc.padStart(6, '0')}`,
        sequenceId: `SEQ_${seqPad}`,
        sequenceName: `SEQUENCE ${seqPad} - ${currentBatch.toUpperCase()}`,
        sceneCode: `Sc${sc}`,
        durationSec,
        durationFrames: Math.round(durationSec * 24),
        grade,
        animatorId: kpAnim ? `art_${kpAnim.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}` : 'unassigned',
        animatorName: kpAnim || ibAnim || 'Unassigned',
        animatorInitials: getInitials(kpAnim || ibAnim || 'UA'),
        stages: {
          keyAnim: kpStatus,
          inBetween: ibStatus,
          cleanup: ibStatus,
          color: compStatus === 'Done' ? 'Done' : (ibStatus === 'Done' ? 'WIP' : 'Waiting'),
          compositing: compStatus,
        },
        approvalStatus,
        version: compStatus === 'Done' ? 'v003' : kpStatus === 'Done' ? 'v002' : 'v001',
        character: char || 'Main Cast',
        location: props ? `Set with ${props.substring(0, 30)}` : 'Studio Location',
        notes: notes ? `${notes} (Render: ${compRender || 'Standard'}, Props: ${props || 'None'})` : (props ? `Props: ${props}` : 'Synced from Google Sheet'),
        updatedAt: compDate || ibDate || kpDate || 'Synced Live',
        lastModifiedBy: kpAnim || 'Google Sheets Sync',
        tags: [currentBatch, `Grade ${grade}`, compRender].filter(Boolean),
        priority: grade === 'S' ? 'Urgent' : grade === 'A1' || grade === 'A2' ? 'High' : 'Medium',
        comments: notes ? [
          {
            id: `com_sheet_${sc}`,
            author: 'Supervisor Note',
            timestamp: kpDate || 'From Sheet',
            timecode: '00:01',
            frameNumber: 24,
            text: notes,
            resolved: approvalStatus === 'Approved',
          }
        ] : [],
        versions: [
          {
            version: compStatus === 'Done' ? 'v003' : 'v001',
            uploadedAt: compDate || 'Live Sync',
            uploader: kpAnim || 'Google Sheets',
            fileSize: '45.8 MB',
            previewUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
            notes: `Synced from Google Sheet row for Scene ${sc}`,
          }
        ],
        timecodeAnnotations: [],
        youtubePrivacyStatus: 'unlisted',
        reviewStatus: approvalStatus === 'Approved' ? 'Approved' : approvalStatus === 'Revision' ? 'Revision' : 'Ready for Review',
      });
    }
  }

  // Convert artistMap to Artist[] array
  const artists: Artist[] = Array.from(artistMap.values()).map((art, idx) => {
    const id = `art_${art.name.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`;
    const capacity = Math.min(100, Math.max(30, Math.round((art.count / 15) * 100)));
    return {
      id,
      name: art.name,
      initials: getInitials(art.name),
      role: art.dept === 'Key Animation' ? 'Senior Key Animator' : 'In-Between / Cleanup Artist',
      department: art.dept === 'Key Animation' ? 'Key Animation' : 'In-Between',
      capacity,
      assignedCuts: art.count,
      heatmap: [
        Math.min(120, capacity + 10),
        capacity,
        Math.max(20, capacity - 15),
        Math.max(10, capacity - 30)
      ],
      avatar: `https://images.unsplash.com/photo-${1534528741775 + (idx * 50)}?w=150&auto=format&fit=crop&q=80`,
    };
  });

  // Calculate timeline sequences
  const timeline: TimelineSequence[] = [];
  const seqGroups = new Map<string, ProductionCut[]>();
  cuts.forEach(c => {
    const list = seqGroups.get(c.sequenceName) || [];
    list.push(c);
    seqGroups.set(c.sequenceName, list);
  });

  let seqDayOffset = 0;
  seqGroups.forEach((seqCuts, seqName) => {
    const seqId = `seq_${seqName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}`;
    const seqDurationFrames = seqCuts.reduce((acc, c) => acc + c.durationFrames, 0);

    const scenes = seqCuts.slice(0, 4).map((cut, idx) => {
      return {
        id: `sc_${cut.id}`,
        name: `${cut.sceneCode} - ${cut.character || 'Action'}`,
        durationFrames: cut.durationFrames,
        subtasks: [
          {
            id: `st_kp_${cut.id}`,
            name: `Keypose (${cut.animatorName})`,
            dept: 'ANIM' as const,
            status: cut.stages.keyAnim,
            startDayOffset: seqDayOffset + idx,
            durationDays: Math.max(2, Math.round(cut.durationSec)),
            progressPercent: cut.stages.keyAnim === 'Done' ? 100 : 50,
          },
          {
            id: `st_ib_${cut.id}`,
            name: 'In-Between & Cleanup',
            dept: 'LO' as const,
            status: cut.stages.inBetween,
            startDayOffset: seqDayOffset + idx + 1,
            durationDays: 2,
            progressPercent: cut.stages.inBetween === 'Done' ? 100 : 30,
          },
          {
            id: `st_comp_${cut.id}`,
            name: 'Compositing & Master Render',
            dept: 'COMP' as const,
            status: cut.stages.compositing,
            startDayOffset: seqDayOffset + idx + 2,
            durationDays: 1,
            progressPercent: cut.stages.compositing === 'Done' ? 100 : 0,
          }
        ]
      };
    });

    timeline.push({
      id: seqId,
      name: seqName,
      durationFrames: seqDurationFrames,
      isExpanded: timeline.length === 0, // expand first sequence by default
      scenes,
    });

    seqDayOffset += 2;
  });

  return {
    cuts,
    artists,
    timeline,
    totalCutsInSheet: cuts.length,
    stats: {
      gradeS: cuts.filter(c => c.grade === 'S').length,
      gradeA: cuts.filter(c => c.grade === 'A' || c.grade === 'A1' || c.grade === 'A2').length,
      gradeB: cuts.filter(c => c.grade === 'B').length,
      gradeC: cuts.filter(c => c.grade === 'C').length,
      totalSeconds,
      kpDone: kpDoneCount,
      ibDone: ibDoneCount,
      compDone: compDoneCount,
    }
  };
}

export interface SheetChangeDiff {
  cutId: string;
  cutCode: string;
  type: 'stage_status' | 'approval' | 'new_cut' | 'artist_assigned' | 'notes_updated' | 'grade_updated';
  title: string;
  detail: string;
  stageKey?: keyof ProductionCut['stages'];
  oldValue?: string;
  newValue?: string;
  author: string;
  notificationType: 'approval' | 'revision' | 'sync' | 'assignment' | 'upload' | 'comment';
  severity: 'normal' | 'urgent' | 'approval';
}

/**
 * Perform deep diff comparison between local cuts state and incoming Google Sheet data
 */
export function detectGoogleSheetChanges(
  previousCuts: ProductionCut[],
  incomingCuts: ProductionCut[]
): SheetChangeDiff[] {
  const diffs: SheetChangeDiff[] = [];
  const prevMap = new Map<string, ProductionCut>();
  
  // Index by cut code (e.g. CUT-001) or id
  previousCuts.forEach(c => {
    prevMap.set(c.code, c);
    prevMap.set(c.id, c);
  });

  for (const newCut of incomingCuts) {
    const prevCut = prevMap.get(newCut.code) || prevMap.get(newCut.id);

    if (!prevCut) {
      // Newly created cut in Google Sheets
      diffs.push({
        cutId: newCut.id,
        cutCode: newCut.code,
        type: 'new_cut',
        title: `New Scene Added: ${newCut.code}`,
        detail: `Added ${newCut.sceneCode} to ${newCut.sequenceName} (${newCut.durationSec}s, Grade ${newCut.grade})`,
        newValue: newCut.code,
        author: newCut.lastModifiedBy || 'Google Sheet',
        notificationType: 'upload',
        severity: 'normal',
      });
      continue;
    }

    // 1. Check Key Animation Stage
    if (prevCut.stages.keyAnim !== newCut.stages.keyAnim) {
      const isDone = newCut.stages.keyAnim === 'Done';
      const isRev = newCut.stages.keyAnim === 'Revision';
      diffs.push({
        cutId: newCut.id,
        cutCode: newCut.code,
        type: 'stage_status',
        stageKey: 'keyAnim',
        title: `${newCut.code} • Key Animation ${newCut.stages.keyAnim}`,
        detail: `Status changed from ${prevCut.stages.keyAnim} → ${newCut.stages.keyAnim} (${newCut.animatorName})`,
        oldValue: prevCut.stages.keyAnim,
        newValue: newCut.stages.keyAnim,
        author: newCut.animatorName || 'Key Animator',
        notificationType: isRev ? 'revision' : isDone ? 'approval' : 'assignment',
        severity: isRev ? 'urgent' : isDone ? 'approval' : 'normal',
      });
    }

    // 2. Check In-Between Stage
    if (prevCut.stages.inBetween !== newCut.stages.inBetween) {
      const isDone = newCut.stages.inBetween === 'Done';
      const isRev = newCut.stages.inBetween === 'Revision';
      diffs.push({
        cutId: newCut.id,
        cutCode: newCut.code,
        type: 'stage_status',
        stageKey: 'inBetween',
        title: `${newCut.code} • In-Between ${newCut.stages.inBetween}`,
        detail: `Status changed from ${prevCut.stages.inBetween} → ${newCut.stages.inBetween}`,
        oldValue: prevCut.stages.inBetween,
        newValue: newCut.stages.inBetween,
        author: newCut.lastModifiedBy || 'In-Between Team',
        notificationType: isRev ? 'revision' : isDone ? 'approval' : 'assignment',
        severity: isRev ? 'urgent' : isDone ? 'approval' : 'normal',
      });
    }

    // 3. Check Compositing Stage
    if (prevCut.stages.compositing !== newCut.stages.compositing) {
      const isDone = newCut.stages.compositing === 'Done';
      const isRev = newCut.stages.compositing === 'Revision';
      diffs.push({
        cutId: newCut.id,
        cutCode: newCut.code,
        type: 'stage_status',
        stageKey: 'compositing',
        title: `${newCut.code} • Compositing & Render ${newCut.stages.compositing}`,
        detail: `Status updated to ${newCut.stages.compositing}`,
        oldValue: prevCut.stages.compositing,
        newValue: newCut.stages.compositing,
        author: 'Compositing Lead',
        notificationType: isRev ? 'revision' : isDone ? 'approval' : 'assignment',
        severity: isRev ? 'urgent' : isDone ? 'approval' : 'normal',
      });
    }

    // 4. Check Approval Status
    if (prevCut.approvalStatus !== newCut.approvalStatus) {
      const isApproved = newCut.approvalStatus === 'Approved';
      diffs.push({
        cutId: newCut.id,
        cutCode: newCut.code,
        type: 'approval',
        title: `${newCut.code} • Approval: ${newCut.approvalStatus}`,
        detail: `Approval transition from ${prevCut.approvalStatus} → ${newCut.approvalStatus}`,
        oldValue: prevCut.approvalStatus,
        newValue: newCut.approvalStatus,
        author: 'Director',
        notificationType: isApproved ? 'approval' : 'revision',
        severity: isApproved ? 'approval' : 'urgent',
      });
    }

    // 5. Check Artist Assignment
    if (prevCut.animatorName !== newCut.animatorName && newCut.animatorName && newCut.animatorName !== 'Unassigned') {
      diffs.push({
        cutId: newCut.id,
        cutCode: newCut.code,
        type: 'artist_assigned',
        title: `${newCut.code} Assigned to ${newCut.animatorName}`,
        detail: `Artist reassignment: ${prevCut.animatorName || 'Unassigned'} → ${newCut.animatorName}`,
        oldValue: prevCut.animatorName,
        newValue: newCut.animatorName,
        author: 'Production Coordinator',
        notificationType: 'assignment',
        severity: 'normal',
      });
    }

    // 6. Check Notes / Revision comments
    if (newCut.notes && prevCut.notes !== newCut.notes && newCut.notes !== 'Synced from Google Sheet') {
      diffs.push({
        cutId: newCut.id,
        cutCode: newCut.code,
        type: 'notes_updated',
        title: `${newCut.code} Note Updated`,
        detail: `"${newCut.notes.substring(0, 50)}${newCut.notes.length > 50 ? '...' : ''}"`,
        newValue: newCut.notes,
        author: 'Supervisor',
        notificationType: 'comment',
        severity: 'normal',
      });
    }
  }

  return diffs;
}
