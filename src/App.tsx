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

const MainLayout: React.FC = () => {
  const { activeTab } = useProduction();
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
  return (
    <ProductionProvider>
      <MainLayout />
    </ProductionProvider>
  );
}
