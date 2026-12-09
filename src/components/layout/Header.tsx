/**
 * Header — Cabeçalho principal com breadcrumb e ações globais
 */

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useThemeControl } from '../../theme';
import { STUDY_TRACK_LIST, useStudyTrack } from '../../context/StudyTrackContext';
import { ChevronRightIcon, MenuIcon, MoonIcon, SunIcon } from '../ui/Icons';

const TrackAccentBarStl = styled.div<{ $accent: string }>`
  height: 3px;
  width: 100%;
  background: ${({ $accent }) => $accent};
  transition: background ${({ theme }) => theme.transitions.fast};
`;

const TrackSwitcherStl = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.background.tertiary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
`;

const TrackPillButtonStl = styled.button<{ $active: boolean; $accent: string; $accentSoft: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  border: 1px solid ${({ $active, $accent }) => ($active ? $accent : 'transparent')};
  background: ${({ $active, $accentSoft }) => ($active ? $accentSoft : 'transparent')};
  color: ${({ theme, $active, $accent }) => ($active ? $accent : theme.colors.text.secondary)};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme, $active }) => ($active ? theme.fontWeights.bold : theme.fontWeights.medium)};
  cursor: pointer;
  white-space: nowrap;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme, $active, $accent }) => ($active ? $accent : theme.colors.text.primary)};
    background: ${({ theme, $active, $accentSoft }) => ($active ? $accentSoft : theme.colors.background.secondary)};
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.brand.light};
  }

  @media (max-width: 768px) {
    padding: 0 8px;
    span.track-label {
      display: ${({ $active }) => ($active ? 'inline' : 'none')};
    }
  }
`;

const HeaderWrapper = styled.header`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.zIndices.sticky};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(9, 13, 22, 0.82)' : 'rgba(255, 255, 255, 0.85)'};
  backdrop-filter: blur(12px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.primary};
`;

const HeaderInner = styled.div`
  max-width: ${({ theme }) => theme.containers.xl};
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.spacing[6]};
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[4]};

  @media (max-width: 640px) {
    padding: 0 ${({ theme }) => theme.spacing[4]};
  }
`;

const LeftGroupStl = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  min-width: 0;
`;

const BreadcrumbStl = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  min-width: 0;
`;

const BreadcrumbRootStl = styled.span`
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.text.tertiary};

  @media (max-width: 640px) {
    display: none;
  }
`;

const BreadcrumbSepStl = styled.span`
  color: ${({ theme }) => theme.colors.text.disabled};
  display: inline-flex;

  @media (max-width: 640px) {
    display: none;
  }
`;

const BreadcrumbCurrentStl = styled.span`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const FontSizeToggleStl = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[1]};
  height: 36px;
  min-width: 36px;
  padding: 0 ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.brand.light : theme.colors.background.tertiary};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.brand.primary : theme.colors.text.primary};
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.brand.primary : theme.colors.border.primary};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.background.secondary};
    border-color: ${({ theme }) => theme.colors.border.secondary};
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.brand.light};
  }
`;

const ThemeToggle = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.background.tertiary};
  color: #f59e0b;
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.background.secondary};
    border-color: ${({ theme }) => theme.colors.border.secondary};
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.brand.light};
  }
`;

const UserMenu = styled.div`
  position: relative;
`;

const UserButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: 4px 12px 4px 6px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.background.tertiary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.background.secondary};
    border-color: ${({ theme }) => theme.colors.border.secondary};
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.brand.light};
  }
`;

const Avatar = styled.div`
  width: 28px;
  height: 28px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: #4f46e5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  font-size: ${({ theme }) => theme.fontSizes.xs};
`;

const Dropdown = styled.div<{ $open: boolean }>`
  position: absolute;
  top: calc(100% + ${({ theme }) => theme.spacing[2]});
  right: 0;
  min-width: 200px;
  background: ${({ theme }) => theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  transform: ${({ $open }) => ($open ? 'translateY(0)' : 'translateY(-8px)')};
  transition: all ${({ theme }) => theme.transitions.fast};
  z-index: ${({ theme }) => theme.zIndices.dropdown};
  overflow: hidden;
`;

const DropdownItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.normal};
  text-align: left;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.background.tertiary};
  }
`;

const DropdownDivider = styled.div`
  height: 1px;
  background: ${({ theme }) => theme.colors.border.primary};
  margin: ${({ theme }) => theme.spacing[1]} 0;
`;

const SidebarToggle = styled.button`
  display: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.background.tertiary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  @media (max-width: 1024px) {
    display: flex;
  }

  &:hover {
    background: ${({ theme }) => theme.colors.background.secondary};
  }
`;

function getBreadcrumbLabel(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/estudo')) return 'Estudo Diário';
  if (pathname.startsWith('/biblioteca/novo')) return 'Novo Conteúdo';
  if (pathname.startsWith('/biblioteca')) return 'Biblioteca';
  if (pathname.startsWith('/config')) return 'Configurações';
  if (pathname.startsWith('/atividade')) return 'Atividade';
  return 'SafeZone';
}

export function Header() {
  const { themeName, toggleTheme, fontSizePx, cycleFontSize } = useThemeControl();
  const { activeTrack, trackMeta, setActiveTrack } = useStudyTrack();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const fontScalePercent = Math.round((fontSizePx / 16) * 100);
  const fontButtonTitle =
    fontSizePx === 16
      ? 'Aumentar tamanho da fonte (atual: padrão 100%)'
      : fontSizePx === 18
        ? 'Aumentar tamanho da fonte (atual: grande 113%)'
        : 'Restaurar tamanho padrão da fonte (atual: extra grande 125%)';

  const currentPage = getBreadcrumbLabel(location.pathname);

  return (
    <HeaderWrapper>
      <TrackAccentBarStl $accent={trackMeta.accent} aria-hidden="true" />
      <HeaderInner>
        <LeftGroupStl>
          <SidebarToggle
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('sidebar-mobile-toggle'))}
            aria-label="Abrir menu lateral"
            aria-controls="sidebar"
          >
            <MenuIcon size={18} />
          </SidebarToggle>

          <BreadcrumbStl>
            <BreadcrumbRootStl>SafeZone Studies</BreadcrumbRootStl>
            <BreadcrumbSepStl>
              <ChevronRightIcon size={14} />
            </BreadcrumbSepStl>
            <BreadcrumbCurrentStl>{currentPage}</BreadcrumbCurrentStl>
          </BreadcrumbStl>
        </LeftGroupStl>

        <HeaderActions>
          <TrackSwitcherStl role="group" aria-label="Campo de estudo ativo">
            {STUDY_TRACK_LIST.map((track) => (
              <TrackPillButtonStl
                key={track.id}
                type="button"
                $active={activeTrack === track.id}
                $accent={track.accent}
                $accentSoft={track.accentSoft}
                aria-pressed={activeTrack === track.id}
                title={`${track.label} — ${track.subtitle}`}
                onClick={() => setActiveTrack(track.id)}
              >
                <span aria-hidden="true">{track.icon}</span>
                <span className="track-label">{track.shortLabel}</span>
              </TrackPillButtonStl>
            ))}
          </TrackSwitcherStl>
          <FontSizeToggleStl
            type="button"
            $active={fontSizePx > 16}
            onClick={cycleFontSize}
            aria-label={fontButtonTitle}
            title={fontButtonTitle}
          >
            <span>A+</span>
            {fontSizePx > 16 && <span>{fontScalePercent}%</span>}
          </FontSizeToggleStl>

          <ThemeToggle
            type="button"
            onClick={toggleTheme}
            aria-label={themeName === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
            title={themeName === 'light' ? 'Modo escuro (Alt+T)' : 'Modo claro (Alt+T)'}
          >
            {themeName === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
          </ThemeToggle>

          <UserMenu>
            <UserButton
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
            >
              <Avatar>R</Avatar>
              <span>Renato</span>
            </UserButton>
            <Dropdown $open={userMenuOpen} role="menu">
              <DropdownItem
                role="menuitem"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/config');
                }}
              >
                Configurações
              </DropdownItem>
              <DropdownItem
                role="menuitem"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/atividade');
                }}
              >
                Atividade
              </DropdownItem>
              <DropdownDivider />
              <DropdownItem
                role="menuitem"
                onClick={() => setUserMenuOpen(false)}
                style={{ color: '#f43f5e' }}
              >
                Fechar
              </DropdownItem>
            </Dropdown>
          </UserMenu>
        </HeaderActions>
      </HeaderInner>
    </HeaderWrapper>
  );
}
