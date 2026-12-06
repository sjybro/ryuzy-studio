/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ProductionProvider, useProduction } from './context/ProductionContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ProductionTableView } from './components/ProductionTableView';
import { TimelineView } from './components/TimelineView';
import { WorkloadView } from './components/WorkloadView';
import { BoardView } from './components/BoardView';
import { OverviewView } from './components/OverviewView';
import { VideoApprovalView } from './components/VideoApprovalView';
import { GoogleSheetsSyncModal } from './components/GoogleSheetsSyncModal';
import { CutDetailModal } from './components/CutDetailModal';
import { AddCutModal } from './components/AddCutModal';
import { NewProjectModal } from './components/NewProjectModal';
import { NewEpisodeModal } from './components/NewEpisodeModal';
import { AddTaskModal } from './components/AddTaskModal';
import { FilterDrawer } from './components/FilterDrawer';
import { AuditHistoryModal } from './components/AuditHistoryModal';
import { NotificationToast } from './components/NotificationToast';
import { SettingsModal } from './components/SettingsModal';
import { SupportModal } from './components/SupportModal';
import { ClientReviewPage } from './components/ClientReviewPage';
import { StudioGate } from './components/StudioGate';

const MainLayout: React.FC<{ signOut?: () => Promise<void> }> = ({ signOut }) => {
  const { activeTab, isShared, teamSync } = useProduction();
  const [signOutError, setSignOutError] = useState('');
  const [currentNav, setCurrentNav] = useState('episodes');

  const renderActiveView = () => {
    switch (activeTab) {
      case 'Production Table':
        return <ProductionTableView />;
      case 'Video Approval':
        return <VideoApprovalView />;
      case 'Dashboard':
        return <DashboardView />;
      case 'Timeline':
        return <TimelineView />;
      case 'Workload':
        return <WorkloadView />;
      case 'Board':
        return <BoardView />;
      case 'Overview':
        return <OverviewView />;
      default:
        return <ProductionTableView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#e2e2e8] flex">
      {/* Fixed Left Sidebar */}
      <Sidebar currentNav={currentNav} setCurrentNav={setCurrentNav} />

      {/* Main Content Area */}
      <div className="flex-1 md:pl-[280px] flex flex-col min-w-0">
        {/* Fixed Top Header */}
        <Header />

        {/* Dynamic Main Workspace Container */}
        <main className="flex-1 mt-[56px] p-4 sm:p-6 overflow-y-auto min-h-[calc(100vh-56px)]">
          <div className="max-w-[1700px] mx-auto w-full">
            {isShared && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 px-3 py-2 text-xs text-slate-300">
              <span role="status">
                {teamSync.status === 'synced' && 'Team workspace synced'}
                {teamSync.status === 'saving' && 'Saving team changes…'}
                {teamSync.status === 'offline' && 'Team server unavailable. Keep this tab open while it reconnects.'}
                {teamSync.status === 'expired' && 'Session expired. Open the studio in a new tab and sign in to reconnect.'}
                {teamSync.status === 'conflict' && `Conflicting edits on ${teamSync.conflictCount} items. Team versions are available for those items.`}
              </span>
              {teamSync.status === 'conflict' && <button className="underline" onClick={teamSync.resolveConflict}>Use team versions for conflicts</button>}
              {signOut && <button className="underline disabled:opacity-40" disabled={teamSync.status !== 'synced'} onClick={() => {
                setSignOutError('');
                void signOut().catch(() => setSignOutError('Could not sign out. Try again.'));
              }}>Sign out</button>}
              {signOutError && <p role="alert" className="text-red-300">{signOutError}</p>}
            </div>}
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Interactive Overlays & Modals */}
      <GoogleSheetsSyncModal />
      <CutDetailModal />
      <AddCutModal />
      <NewProjectModal />
      <NewEpisodeModal />
      <AddTaskModal />
      <FilterDrawer />
      <AuditHistoryModal />
      <SettingsModal />
      <SupportModal />
      <NotificationToast />
    </div>
  );
};

export default function App() {
  const token = window.location.pathname.match(/^\/review\/([A-Za-z0-9_-]{43})\/?$/)?.[1];
  if (token) return <ClientReviewPage token={token} />;
  return (
    <StudioGate>
      {(workspace, signOut) => <ProductionProvider sharedWorkspace={workspace}>
        <MainLayout signOut={signOut} />
      </ProductionProvider>}
    </StudioGate>
  );
}
