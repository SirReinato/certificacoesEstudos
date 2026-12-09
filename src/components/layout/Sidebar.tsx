/**
 * Sidebar — Menu lateral fixo de navegação
 * Sempre visível no desktop (colapsável 288px / 80px) e drawer no mobile
 */

import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useThemeControl } from '../../theme';
import { useStudyTrack } from '../../context/StudyTrackContext';
import { contentService } from '../../storage';
import { BrandLogo } from '../ui/BrandLogo';
import {
  ChevronsUpDownIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  MoonIcon,
  PanelLeftCloseIcon,
  PlusCircleIcon,
  SettingsIcon,
  SunIcon,
  TargetIcon,
  XIcon,
} from '../ui/Icons';

const MobileBackdropStl = styled.div<{ $open: boolean }>`
  display: none;
  @media (max-width: 1024px) {
    display: ${({ $open }) => ($open ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    background: rgba(9, 13, 22, 0.7);
    backdrop-filter: blur(4px);
    z-index: ${({ theme }) => theme.zIndices.sidebar - 1};
  }
`;

const SidebarWrapper = styled.aside<{ $collapsed: boolean; $mobileOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: ${({ theme }) => theme.zIndices.sidebar};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(15, 23, 42, 0.96)' : theme.colors.background.primary};
  border-right: 1px solid ${({ theme }) => theme.colors.border.primary};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: width ${({ theme }) => theme.transitions.normal}, transform ${({ theme }) => theme.transitions.normal};
  width: ${({ $collapsed }) => ($collapsed ? '80px' : '288px')};

  @media (max-width: 1024px) {
    width: 288px;
    transform: ${({ $mobileOpen }) => ($mobileOpen ? 'translateX(0)' : 'translateX(-100%)')};
    box-shadow: ${({ theme }) => theme.shadows.xl};
  }
`;

const SidebarHeader = styled.div<{ $collapsed: boolean }>`
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'space-between')};
  padding: 0 ${({ theme }) => theme.spacing[4]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.primary};
  flex-shrink: 0;
`;

const Logo = styled(NavLink)<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  text-decoration: none;
  color: inherit;
  white-space: nowrap;
  overflow: hidden;
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
  width: ${({ $collapsed }) => ($collapsed ? 0 : 'auto')};
  transition: opacity ${({ theme }) => theme.transitions.fast};

  &:hover {
    text-decoration: none;
  }
`;

const CollapseButtonStl = styled.button<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.tertiary};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
  flex-shrink: 0;

  &:hover {
    background: ${({ theme }) => theme.colors.background.tertiary};
    color: ${({ theme }) => theme.colors.text.primary};
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.brand.light};
  }

  svg {
    transition: transform ${({ theme }) => theme.transitions.fast};
    transform: ${({ $collapsed }) => ($collapsed ? 'rotate(180deg)' : 'rotate(0deg)')};
  }

  @media (max-width: 1024px) {
    display: none;
  }
`;

const MobileCloseButtonStl = styled.button`
  display: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.lg};
  color: ${({ theme }) => theme.colors.text.tertiary};

  &:hover {
    background: ${({ theme }) => theme.colors.background.tertiary};
    color: ${({ theme }) => theme.colors.text.primary};
  }

  @media (max-width: 1024px) {
    display: flex;
  }
`;

const Nav = styled.nav`
  flex: 1;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing[4]};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[6]};
`;

const NavSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[1]};
`;

const NavSectionTitle = styled.h3<{ $collapsed: boolean }>`
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.text.tertiary};
  padding: 0 ${({ theme }) => theme.spacing[3]};
  margin-bottom: ${({ theme }) => theme.spacing[1]};
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
  height: ${({ $collapsed }) => ($collapsed ? 0 : 'auto')};
  overflow: hidden;
  transition: opacity ${({ theme }) => theme.transitions.fast};
`;

const NavItem = styled(NavLink)<{ $collapsed: boolean; $active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'flex-start')};
  gap: ${({ theme }) => theme.spacing[3]};
  padding: 10px ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.xl};
  color: ${({ theme, $active }) =>
    $active
      ? theme.name === 'dark'
        ? '#a5b4fc'
        : '#4f46e5'
      : theme.colors.text.secondary};
  background: ${({ theme, $active }) =>
    $active
      ? theme.name === 'dark'
        ? 'rgba(99, 102, 241, 0.15)'
        : '#eef2ff'
      : 'transparent'};
  border: 1px solid
    ${({ theme, $active }) =>
      $active
        ? theme.name === 'dark'
          ? 'rgba(99, 102, 241, 0.3)'
          : 'rgba(199, 210, 254, 0.8)'
        : 'transparent'};
  text-decoration: none;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.medium};
  white-space: nowrap;
  overflow: hidden;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme, $active }) =>
      $active
        ? theme.name === 'dark'
          ? '#a5b4fc'
          : '#4f46e5'
        : theme.colors.text.primary};
    background: ${({ theme, $active }) =>
      $active
        ? theme.name === 'dark'
          ? 'rgba(99, 102, 241, 0.2)'
          : '#e0e7ff'
        : theme.colors.background.tertiary};
    text-decoration: none;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.brand.light};
  }
`;

const NavItemIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
`;

const NavItemText = styled.span<{ $collapsed: boolean }>`
  flex: 1;
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
  width: ${({ $collapsed }) => ($collapsed ? 0 : 'auto')};
  overflow: hidden;
  transition: opacity ${({ theme }) => theme.transitions.fast};
`;

const NavBadgeRoseStl = styled.span`
  font-size: 10px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  padding: 2px 6px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: rgba(244, 63, 94, 0.12);
  color: #fb7185;
  border: 1px solid rgba(244, 63, 94, 0.22);
`;

const NavBadgeCountStl = styled.span`
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  padding: 1px 8px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: #4f46e5;
  color: #ffffff;
`;

const SidebarFooter = styled.div`
  padding: ${({ theme }) => theme.spacing[4]};
  border-top: 1px solid ${({ theme }) => theme.colors.border.primary};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(15, 23, 42, 0.5)' : theme.colors.background.secondary};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
  flex-shrink: 0;
`;

const ThemeToggleBtnStl = styled.button<{ $collapsed: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'space-between')};
  padding: 10px ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(30, 41, 59, 0.9)' : theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.background.tertiary};
  }
`;

const ShortcutKbdStl = styled.span`
  font-size: 10px;
  padding: 2px 6px;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.background.tertiary};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const UserInfo = styled.div<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'flex-start')};
  gap: ${({ theme }) => theme.spacing[3]};
  padding: 10px;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(30, 41, 59, 0.6)' : theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
`;

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: linear-gradient(45deg, #4f46e5, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  flex-shrink: 0;
`;

const UserDetails = styled.div<{ $collapsed: boolean }>`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
  width: ${({ $collapsed }) => ($collapsed ? 0 : 'auto')};
  overflow: hidden;
  transition: opacity ${({ theme }) => theme.transitions.fast};
`;

const UserName = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const UserRole = styled.span<{ $accent?: string }>`
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme, $accent }) => $accent || (theme.name === 'dark' ? '#818cf8' : '#4f46e5')};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export function Sidebar() {
  const { themeName, toggleTheme } = useThemeControl();
  const { activeTrack, trackMeta } = useStudyTrack();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [libraryCount, setLibraryCount] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem('sidebar-collapsed');
      if (saved !== null) setCollapsed(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    contentService
      .getStats(activeTrack)
      .then((stats) => setLibraryCount(stats.total))
      .catch(() => {});
  }, [activeTrack]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('sidebar-collapsed', JSON.stringify(collapsed));
      window.dispatchEvent(new CustomEvent('sidebar-toggle', { detail: { collapsed } }));
    }
  }, [collapsed, mounted]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleMobileToggle = () => setMobileOpen((prev) => !prev);
    const handleLibraryCount = (e: Event) => {
      const detail = (e as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === 'number') setLibraryCount(detail.count);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener('sidebar-mobile-toggle', handleMobileToggle);
    window.addEventListener('library-count-updated', handleLibraryCount);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('sidebar-mobile-toggle', handleMobileToggle);
      window.removeEventListener('library-count-updated', handleLibraryCount);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleTheme]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/biblioteca') return location.pathname === '/biblioteca';
    return location.pathname.startsWith(path);
  };

  if (!mounted) {
    return <SidebarWrapper $collapsed={false} $mobileOpen={false} style={{ visibility: 'hidden' }} />;
  }

  return (
    <>
      <MobileBackdropStl $open={mobileOpen} onClick={() => setMobileOpen(false)} />
      <SidebarWrapper id="sidebar" $collapsed={collapsed} $mobileOpen={mobileOpen}>
        <SidebarHeader $collapsed={collapsed}>
          <Logo to="/" $collapsed={collapsed}>
            <BrandLogo size={36} showText={!collapsed} />
          </Logo>
          <CollapseButtonStl
            type="button"
            $collapsed={collapsed}
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            <PanelLeftCloseIcon size={16} />
          </CollapseButtonStl>
          <MobileCloseButtonStl
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Fechar menu"
          >
            <XIcon size={18} />
          </MobileCloseButtonStl>
        </SidebarHeader>

        <Nav>
          <NavSection>
            <NavSectionTitle $collapsed={collapsed}>Principal</NavSectionTitle>
            <NavItem to="/" $collapsed={collapsed} $active={isActive('/')} title="Dashboard">
              <NavItemIcon>
                <LayoutDashboardIcon size={17} />
              </NavItemIcon>
              <NavItemText $collapsed={collapsed}>Dashboard</NavItemText>
            </NavItem>

            <NavItem to="/estudo" $collapsed={collapsed} $active={isActive('/estudo')} title="Estudo Diário">
              <NavItemIcon>
                <TargetIcon size={17} />
              </NavItemIcon>
              <NavItemText $collapsed={collapsed}>Estudo Diário</NavItemText>
              {!collapsed && <NavBadgeRoseStl>Hoje</NavBadgeRoseStl>}
            </NavItem>

            <NavItem to="/biblioteca" $collapsed={collapsed} $active={isActive('/biblioteca')} title="Biblioteca">
              <NavItemIcon>
                <LibraryIcon size={17} />
              </NavItemIcon>
              <NavItemText $collapsed={collapsed}>Biblioteca</NavItemText>
              {!collapsed && libraryCount !== null && (
                <NavBadgeCountStl>{libraryCount}</NavBadgeCountStl>
              )}
            </NavItem>
          </NavSection>

          <NavSection>
            <NavSectionTitle $collapsed={collapsed}>Ferramentas</NavSectionTitle>
            <NavItem
              to="/biblioteca/novo"
              $collapsed={collapsed}
              $active={isActive('/biblioteca/novo')}
              title="Novo Conteúdo"
            >
              <NavItemIcon>
                <PlusCircleIcon size={17} />
              </NavItemIcon>
              <NavItemText $collapsed={collapsed}>Novo Conteúdo</NavItemText>
            </NavItem>

            <NavItem to="/config" $collapsed={collapsed} $active={isActive('/config')} title="Configurações">
              <NavItemIcon>
                <SettingsIcon size={17} />
              </NavItemIcon>
              <NavItemText $collapsed={collapsed}>Configurações</NavItemText>
            </NavItem>
          </NavSection>
        </Nav>

        <SidebarFooter>
          <ThemeToggleBtnStl
            type="button"
            $collapsed={collapsed}
            onClick={toggleTheme}
            aria-label={themeName === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
            title={themeName === 'light' ? 'Ativar modo escuro (Alt+T)' : 'Ativar modo claro (Alt+T)'}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: '#fbbf24', display: 'inline-flex' }}>
                {themeName === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
              </span>
              {!collapsed && <span>{themeName === 'light' ? 'Modo escuro' : 'Modo claro'}</span>}
            </span>
            {!collapsed && <ShortcutKbdStl>Alt+T</ShortcutKbdStl>}
          </ThemeToggleBtnStl>

          <UserInfo $collapsed={collapsed}>
            <UserAvatar>R</UserAvatar>
            <UserDetails $collapsed={collapsed}>
              <UserName>Renato</UserName>
              <UserRole $accent={trackMeta.accent}>
                {trackMeta.icon} {trackMeta.label}
              </UserRole>
            </UserDetails>
            {!collapsed && (
              <span style={{ color: 'inherit', opacity: 0.5, display: 'inline-flex' }}>
                <ChevronsUpDownIcon size={15} />
              </span>
            )}
          </UserInfo>
        </SidebarFooter>
      </SidebarWrapper>
    </>
  );
}
