/**
 * MainLayout — Layout principal da aplicação com Sidebar fixa
 */

import { useState, useEffect, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import styled from 'styled-components';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useStudyTrack } from '../../context/StudyTrackContext';

const LayoutWrapper = styled.div`
  display: flex;
  min-height: 100vh;
`;

const ContentWrapper = styled.div<{ $sidebarCollapsed: boolean }>`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  margin-left: ${({ $sidebarCollapsed }) => ($sidebarCollapsed ? '80px' : '288px')};
  transition: margin-left ${({ theme }) => theme.transitions.normal};

  @media (max-width: 1024px) {
    margin-left: 0;
  }
`;

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const PageContainer = styled.div`
  flex: 1;
  width: 100%;
  max-width: ${({ theme }) => theme.containers.xl};
  margin: 0 auto;
  padding: ${({ theme }) => theme.spacing[7]} ${({ theme }) => theme.spacing[8]};

  @media (max-width: 640px) {
    padding: ${({ theme }) => theme.spacing[5]} ${({ theme }) => theme.spacing[4]};
  }
`;

const Footer = styled.footer`
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[8]};
  border-top: 1px solid ${({ theme }) => theme.colors.border.primary};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(9, 13, 22, 0.6)' : theme.colors.background.secondary};
  color: ${({ theme }) => theme.colors.text.tertiary};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  margin-top: auto;

  @media (max-width: 640px) {
    padding: ${({ theme }) => theme.spacing[4]};
  }
`;

const FooterInnerStl = styled.div`
  max-width: ${({ theme }) => theme.containers.xl};
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[2]};
`;

export function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { trackMeta } = useStudyTrack();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('sidebar-collapsed');
      if (saved !== null) setSidebarCollapsed(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }

    const handleStorageChange = () => {
      try {
        const current = localStorage.getItem('sidebar-collapsed');
        if (current !== null) setSidebarCollapsed(JSON.parse(current));
      } catch {
        // ignore storage errors
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const syncSidebar = (e: Event) => {
      const detail = (e as CustomEvent<{ collapsed?: boolean }>).detail;
      if (detail?.collapsed !== undefined) {
        setSidebarCollapsed(detail.collapsed);
      }
    };
    window.addEventListener('sidebar-toggle', syncSidebar);
    return () => window.removeEventListener('sidebar-toggle', syncSidebar);
  }, []);

  return (
    <LayoutWrapper>
      <Sidebar />
      <ContentWrapper $sidebarCollapsed={sidebarCollapsed}>
        <Header />
        <MainContent>
          <PageContainer>
            <Suspense fallback={<p role="status">Carregando página...</p>}>
              <Outlet />
            </Suspense>
          </PageContainer>
        </MainContent>
        <Footer>
          <FooterInnerStl>
            <span>SafeZone Studies — {trackMeta.icon} {trackMeta.label} ({trackMeta.subtitle})</span>
            <span>{trackMeta.methodLabel}</span>
          </FooterInnerStl>
        </Footer>
      </ContentWrapper>
    </LayoutWrapper>
  );
}
