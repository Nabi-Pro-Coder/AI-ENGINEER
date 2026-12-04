/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AcademyProvider, useAcademy } from './context/AcademyContext';
import { LanguageProvider } from './context/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthGate } from './components/AuthGate';
import { SidebarLayout } from './components/SidebarLayout';
import { DashboardView } from './views/DashboardView';
import { AITutorView } from './views/AITutorView';
import { RoadmapView } from './views/RoadmapView';
import { CoursesView } from './views/CoursesView';
import { TrainingCenterView } from './views/TrainingCenterView';
import { CodingLabView } from './views/CodingLabView';
import { ProjectsView } from './views/ProjectsView';
import { RevisionCenterView } from './views/RevisionCenterView';
import { NotesView } from './views/NotesView';
import { ResourcesView } from './views/ResourcesView';
import { SkillMapView } from './views/SkillMapView';
import { ResearchCenterView } from './views/ResearchCenterView';
import { TechUniverseView } from './views/TechUniverseView';
import { CareerSimulatorView } from './views/CareerSimulatorView';
import { SettingsView } from './views/SettingsView';

const AcademyShell: React.FC = () => {
  const { user, authLoading, activeNav } = useAcademy();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-panel rounded-2xl p-6 space-y-4">
          <div className="h-5 w-44 rounded bg-slate-800 animate-pulse" />
          <div className="h-3 w-full rounded bg-slate-800/70 animate-pulse" />
          <div className="h-3 w-4/5 rounded bg-slate-800/70 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  const renderView = () => {
    switch (activeNav) {
      case 'dashboard':
        return <DashboardView />;
      case 'tutor':
        return <AITutorView />;
      case 'roadmap':
        return <RoadmapView />;
      case 'courses':
        return <CoursesView />;
      case 'training':
        return <TrainingCenterView />;
      case 'coding-lab':
        return <CodingLabView />;
      case 'projects':
        return <ProjectsView />;
      case 'tech-universe':
      case 'future-tech':
        return <TechUniverseView />;
      case 'revision':
        return <RevisionCenterView />;
      case 'notes':
        return <NotesView />;
      case 'resources':
        return <ResourcesView />;
      case 'skill-map':
        return <SkillMapView />;
      case 'research':
        return <ResearchCenterView />;
      case 'career':
        return <CareerSimulatorView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return <SidebarLayout>{renderView()}</SidebarLayout>;
};

export default function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <AcademyProvider>
          <LanguageProvider>
            <AcademyShell />
          </LanguageProvider>
        </AcademyProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

