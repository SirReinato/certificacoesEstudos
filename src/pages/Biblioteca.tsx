/**
 * Biblioteca — Gerenciamento de conteúdos (PDFs, links, textos)
 * Layout modernizado com KPIs, filtros em pílula, visualização Grade/Lista e modais
 */

import { useState, useMemo, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useLibrary } from '../hooks';
import { STUDY_TRACKS, STUDY_TRACK_LIST, useStudyTrack } from '../context/StudyTrackContext';
import { contentService } from '../storage';
import type { Content, StudyTrackId } from '../types';
import {
  AlignLeftIcon,
  BookOpenIcon,
  CheckSquareIcon,
  ClockIcon,
  FileTextIcon,
  LayersIcon,
  LayoutGridIcon,
  Link2Icon,
  ListIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  SearchXIcon,
  SparklesIcon,
  Trash2Icon,
  XCircleIcon,
  XIcon,
} from '../components/ui/Icons';

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
`;

const PageWrapperStl = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[7]};
`;

const PageHeaderStl = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};

  @media (min-width: 640px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const TitleRowStl = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const TitleStl = styled.h1`
  font-family: 'Plus Jakarta Sans', ${({ theme }) => theme.fontFamilies.sans};
  font-size: ${({ theme }) => theme.fontSizes['3xl']};
  font-weight: 800;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.colors.text.primary};
  margin: 0;
`;

const TrailBadgeStl = styled.span<{ $accent?: string; $accentSoft?: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  background: ${({ $accentSoft }) => $accentSoft || 'rgba(16, 185, 129, 0.12)'};
  color: ${({ theme, $accent }) => $accent || (theme.name === 'dark' ? '#34d399' : '#059669')};
  border: 1px solid ${({ $accent }) => ($accent ? `${$accent}44` : 'rgba(16, 185, 129, 0.25)')};
`;

const TrackCardBadgeStl = styled.span<{ $accent: string; $accentSoft: string }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ $accent }) => $accent};
  background: ${({ $accentSoft }) => $accentSoft};
  border: 1px solid ${({ $accent }) => `${$accent}33`};
`;

const FieldSelectStl = styled.select`
  width: 100%;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  background: ${({ theme }) =>
    theme.name === 'dark' ? '#090d16' : theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  color: ${({ theme }) => theme.colors.text.primary};

  &:focus {
    outline: none;
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  }
`;

const PulseDotStl = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #10b981;
  animation: ${pulse} 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
`;

const SubtitleStl = styled.p`
  margin: 4px 0 0;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const AddButtonStl = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: 10px 20px;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: #4f46e5;
  color: #ffffff;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-decoration: none;
  box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.25);
  transition: all ${({ theme }) => theme.transitions.fast};
  align-self: flex-start;

  @media (min-width: 640px) {
    align-self: auto;
  }

  &:hover {
    background: #6366f1;
    color: #ffffff;
    text-decoration: none;
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.45);
  }
`;

/* KPI Grid */
const KpiGridStl = styled.section`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing[4]};

  @media (min-width: 640px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
`;

const KpiCardStl = styled.div<{ $spanFullMobile?: boolean }>`
  padding: ${({ theme }) => theme.spacing[5]};
  border-radius: ${({ theme }) => theme.radii['2xl']};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(15, 23, 42, 0.9)' : theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;

  ${({ $spanFullMobile }) =>
    $spanFullMobile &&
    `
    @media (max-width: 639px) {
      grid-column: span 2 / span 2;
    }
  `}

  &:hover {
    transform: translateY(-2px);
    border-color: ${({ theme }) => theme.colors.border.secondary};
  }
`;

const KpiTopStl = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const KpiLabelStl = styled.span`
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const KpiIconBoxStl = styled.div<{ $bg: string; $color: string }>`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const KpiValueRowStl = styled.div`
  margin-top: ${({ theme }) => theme.spacing[3]};
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const KpiValueStl = styled.span<{ $color?: string }>`
  font-family: 'Plus Jakarta Sans', ${({ theme }) => theme.fontFamilies.sans};
  font-size: ${({ theme }) => theme.fontSizes['3xl']};
  font-weight: 800;
  line-height: 1;
  color: ${({ theme, $color }) => $color || theme.colors.text.primary};
`;

const KpiUnitStl = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

/* Unified Toolbar */
const ToolbarStl = styled.section`
  padding: ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii['2xl']};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(15, 23, 42, 0.9)' : theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};

  @media (min-width: 1024px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const SearchBoxStl = styled.div`
  position: relative;
  flex: 1;
`;

const SearchIconWrapStl = styled.span`
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.text.tertiary};
  pointer-events: none;
  display: inline-flex;
`;

const SearchInputStl = styled.input`
  width: 100%;
  padding: 10px 36px 10px 40px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(9, 13, 22, 0.7)' : theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  transition: all ${({ theme }) => theme.transitions.fast};

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.tertiary};
  }

  &:focus {
    outline: none;
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  }
`;

const ClearSearchBtnStl = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.text.tertiary};
  display: inline-flex;
  padding: 2px;

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const ControlsGroupStl = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[2]};

  @media (min-width: 640px) {
    justify-content: flex-end;
  }
`;

const PillsGroupStl = styled.div`
  display: inline-flex;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(9, 13, 22, 0.8)' : theme.colors.background.tertiary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
`;

const FilterPillStl = styled.button<{ $active: boolean }>`
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.lg};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  background: ${({ theme, $active }) =>
    $active
      ? theme.name === 'dark'
        ? '#1e293b'
        : '#ffffff'
      : 'transparent'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.text.primary : theme.colors.text.tertiary};
  box-shadow: ${({ theme, $active }) => ($active ? theme.shadows.sm : 'none')};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const SortSelectStl = styled.select`
  appearance: none;
  padding: 8px 34px 8px 14px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  background-color: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(9, 13, 22, 0.8)' : theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;

  &:focus {
    outline: none;
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  }
`;

const ViewSwitcherStl = styled.div`
  display: none;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(9, 13, 22, 0.8)' : theme.colors.background.tertiary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};

  @media (min-width: 640px) {
    display: inline-flex;
  }
`;

const ViewBtnStl = styled.button<{ $active: boolean }>`
  padding: 6px;
  border-radius: ${({ theme }) => theme.radii.lg};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme, $active }) =>
    $active
      ? theme.name === 'dark'
        ? '#1e293b'
        : '#ffffff'
      : 'transparent'};
  color: ${({ theme, $active }) =>
    $active
      ? theme.name === 'dark'
        ? '#818cf8'
        : '#4f46e5'
      : theme.colors.text.tertiary};
  box-shadow: ${({ theme, $active }) => ($active ? theme.shadows.sm : 'none')};
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

/* Cards Container */
const CardsGridStl = styled.div<{ $view: 'grid' | 'list' }>`
  display: ${({ $view }) => ($view === 'list' ? 'flex' : 'grid')};
  flex-direction: column;
  gap: ${({ theme, $view }) => ($view === 'list' ? theme.spacing[3] : theme.spacing[5])};

  ${({ $view }) =>
    $view === 'grid' &&
    `
    grid-template-columns: repeat(1, minmax(0, 1fr));
    @media (min-width: 768px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    @media (min-width: 1280px) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  `}
`;

const StudyCardStl = styled.article<{ $view: 'grid' | 'list' }>`
  border-radius: ${({ theme }) => theme.radii['2xl']};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(15, 23, 42, 0.95)' : theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  overflow: hidden;
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.22s ease, box-shadow 0.22s ease;

  ${({ $view, theme }) =>
    $view === 'list'
      ? `
    padding: ${theme.spacing[5]};
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: ${theme.spacing[4]};
    @media (min-width: 1024px) {
      flex-direction: row;
      align-items: center;
    }
  `
      : `
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  `}

  &:hover {
    transform: translateY(-3px);
    border-color: rgba(99, 102, 241, 0.45);
    box-shadow: ${({ theme }) => theme.shadows.md};
  }
`;

const CardMainStl = styled.div<{ $view: 'grid' | 'list' }>`
  padding: ${({ theme, $view }) => ($view === 'list' ? '0' : theme.spacing[6])};
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $view }) => ($view === 'list' ? theme.spacing[2] : theme.spacing[4])};
  flex: 1;
  min-width: 0;
`;

const BadgesRowStl = styled.div<{ $list?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $list }) => ($list ? 'flex-start' : 'space-between')};
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const TypeBadgeStl = styled.span<{ $type: Content['type'] }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.lg};
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: 0.03em;
  text-transform: uppercase;

  ${({ $type, theme }) => {
    const isDark = theme.name === 'dark';
    switch ($type) {
      case 'pdf':
        return `
          background: rgba(6, 182, 212, 0.12);
          color: ${isDark ? '#22d3ee' : '#0891b2'};
          border: 1px solid rgba(6, 182, 212, 0.25);
        `;
      case 'link':
        return `
          background: rgba(16, 185, 129, 0.12);
          color: ${isDark ? '#34d399' : '#059669'};
          border: 1px solid rgba(16, 185, 129, 0.25);
        `;
      default:
        return `
          background: rgba(245, 158, 11, 0.12);
          color: ${isDark ? '#fbbf24' : '#d97706'};
          border: 1px solid rgba(245, 158, 11, 0.25);
        `;
    }
  }}
`;

const TagPillStl = styled.span`
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(30, 41, 59, 0.9)' : theme.colors.background.tertiary};
  color: ${({ theme }) => theme.colors.text.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
`;

const CardTitleStl = styled.h3<{ $list?: boolean }>`
  font-family: 'Plus Jakarta Sans', ${({ theme }) => theme.fontFamilies.sans};
  font-size: ${({ theme, $list }) => ($list ? theme.fontSizes.base : '17px')};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  line-height: 1.38;
  color: ${({ theme }) => theme.colors.text.primary};
  margin: 0;
  ${({ $list }) =>
    !$list &&
    `
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 46px;
  `}
`;

const MetaRowStl = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const MetaItemStl = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

const ProgressSectionStl = styled.div<{ $list?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 6px;
  ${({ $list }) =>
    $list
      ? `
    width: 100%;
    @media (min-width: 640px) {
      width: 176px;
    }
  `
      : `padding-top: 6px;`}
`;

const ProgressLabelsStl = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.text.tertiary};

  strong {
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const ProgressTrackStl = styled.div`
  width: 100%;
  height: 8px;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) =>
    theme.name === 'dark' ? '#1e293b' : theme.colors.background.tertiary};
  overflow: hidden;
`;

const ProgressFillStl = styled.div<{ $progress: number }>`
  height: 100%;
  width: ${({ $progress }) => Math.min(100, Math.max(0, $progress))}%;
  background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #34d399 100%);
  border-radius: ${({ theme }) => theme.radii.full};
  transition: width 0.5s ease;
`;

const CardFooterStl = styled.div`
  padding: 14px 20px;
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(9, 13, 22, 0.5)' : theme.colors.background.secondary};
  border-top: 1px solid ${({ theme }) => theme.colors.border.primary};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const ListRightGroupStl = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};

  @media (min-width: 640px) {
    flex-direction: row;
    align-items: center;
  }
`;

const StudyLinkBtnStl = styled(Link)`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  background: #4f46e5;
  color: #ffffff;
  text-decoration: none;
  box-shadow: 0 2px 6px rgba(79, 70, 229, 0.25);
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: #6366f1;
    color: #ffffff;
    text-decoration: none;
  }
`;

const GhostActionBtnStl = styled.button`
  padding: 8px 12px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.background.tertiary};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const DangerActionBtnStl = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => (theme.name === 'dark' ? '#fb7185' : '#e11d48')};
  background: rgba(244, 63, 94, 0.1);
  border: 1px solid rgba(244, 63, 94, 0.22);
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: rgba(244, 63, 94, 0.2);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

/* Empty & Loading States */
const EmptyBoxStl = styled.div`
  padding: ${({ theme }) => theme.spacing[16]} ${({ theme }) => theme.spacing[4]};
  text-align: center;
  border-radius: ${({ theme }) => theme.radii['2xl']};
  background: ${({ theme }) =>
    theme.name === 'dark' ? 'rgba(15, 23, 42, 0.6)' : theme.colors.background.primary};
  border: 1px dashed ${({ theme }) => theme.colors.border.secondary};
`;

const EmptyIconCircleStl = styled.div`
  width: 48px;
  height: 48px;
  border-radius: ${({ theme }) => theme.radii['2xl']};
  background: ${({ theme }) => theme.colors.background.tertiary};
  color: ${({ theme }) => theme.colors.text.tertiary};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${({ theme }) => theme.spacing[3]};
`;

const EmptyTitleStl = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.base};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  margin: 0;
`;

const EmptyDescStl = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.text.tertiary};
  max-width: 420px;
  margin: ${({ theme }) => theme.spacing[1]} auto 0;
`;

const ResetBtnStl = styled.button`
  margin-top: ${({ theme }) => theme.spacing[4]};
  padding: 8px 16px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  background: #4f46e5;
  color: #ffffff;

  &:hover {
    background: #6366f1;
  }
`;

/* Modals */
const ModalBackdropStl = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndices.modal};
  background: rgba(9, 13, 22, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing[4]};
`;

const ModalCardStl = styled.div<{ $maxWidth?: string }>`
  width: 100%;
  max-width: ${({ $maxWidth }) => $maxWidth || '480px'};
  border-radius: ${({ theme }) => theme.radii['2xl']};
  background: ${({ theme }) =>
    theme.name === 'dark' ? '#0f172a' : theme.colors.background.primary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  box-shadow: ${({ theme }) => theme.shadows.xl};
  overflow: hidden;
`;

const ModalHeaderStl = styled.div`
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[6]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.primary};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ModalTitleStl = styled.h2`
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  margin: 0;
`;

const ModalFormStl = styled.form`
  padding: ${({ theme }) => theme.spacing[6]};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
`;

const FieldLabelStl = styled.label`
  display: block;
  font-size: 11px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${({ theme }) => theme.colors.text.tertiary};
  margin-bottom: 6px;
`;

const FieldInputStl = styled.input`
  width: 100%;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  background: ${({ theme }) =>
    theme.name === 'dark' ? '#090d16' : theme.colors.background.secondary};
  border: 1px solid ${({ theme }) => theme.colors.border.primary};
  color: ${({ theme }) => theme.colors.text.primary};

  &:focus {
    outline: none;
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  }
`;

const ModalFooterStl = styled.div`
  padding-top: ${({ theme }) => theme.spacing[3]};
  border-top: 1px solid ${({ theme }) => theme.colors.border.primary};
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing[3]};
`;

const PrimaryModalBtnStl = styled.button`
  padding: 8px 20px;
  border-radius: ${({ theme }) => theme.radii.xl};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  background: #4f46e5;
  color: #ffffff;

  &:hover:not(:disabled) {
    background: #6366f1;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ToastStl = styled.div`
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: ${({ theme }) => theme.zIndices.toast};
  padding: 12px 18px;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: #0f172a;
  color: #f8fafc;
  border: 1px solid rgba(99, 102, 241, 0.4);
  box-shadow: ${({ theme }) => theme.shadows.lg};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`;

function getTypeLabel(type: Content['type']): string {
  if (type === 'pdf') return 'PDF';
  if (type === 'link') return 'LINK';
  return 'TEXTO';
}

function TypeIcon({ type }: { type: Content['type'] }) {
  if (type === 'pdf') return <FileTextIcon size={12} />;
  if (type === 'link') return <Link2Icon size={12} />;
  return <AlignLeftIcon size={12} />;
}

export function Biblioteca() {
  const { activeTrack, trackMeta } = useStudyTrack();
  const [showAllTracks, setShowAllTracks] = useState(false);
  const { contents, loading, stats, updateContent, deleteContent } = useLibrary(
    showAllTracks ? undefined : activeTrack
  );
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'text' | 'link' | 'pdf'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'cards_desc' | 'mastery_desc' | 'az'>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [editingItem, setEditingItem] = useState<Content | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editTrack, setEditTrack] = useState<StudyTrackId>('AI-200');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingItem, setDeletingItem] = useState<Content | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? null : curr)), 3000);
  };

  const filteredContents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return contents
      .filter((c) => {
        if (typeFilter !== 'all' && c.type !== typeFilter) return false;
        if (query) {
          const matchesTitle = c.title.toLowerCase().includes(query);
          const matchesTags = c.tags.some((t) => t.toLowerCase().includes(query));
          if (!matchesTitle && !matchesTags) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'cards_desc':
            return b.flashcardsCount - a.flashcardsCount;
          case 'mastery_desc':
            return b.mastery - a.mastery;
          case 'az':
            return a.title.localeCompare(b.title);
          case 'recent':
          default:
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        }
      });
  }, [contents, search, typeFilter, sortBy]);

  const openEditModal = (item: Content) => {
    setEditingItem(item);
    setEditTitle(item.title);
    setEditTags(item.tags.join(', '));
    setEditTrack(item.studyTrack ?? 'AI-200');
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editTitle.trim()) return;
    setSavingEdit(true);
    try {
      const parsedTags = editTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const currentTrack = editingItem.studyTrack ?? 'AI-200';
      if (editTrack !== currentTrack) {
        await contentService.moveTrack(editingItem.id, editTrack);
      }
      await updateContent(editingItem.id, {
        title: editTitle.trim(),
        tags: parsedTags,
      });
      setEditingItem(null);
      showToast(
        editTrack !== currentTrack
          ? `Conteúdo atualizado e movido para ${STUDY_TRACKS[editTrack].label}.`
          : 'Conteúdo atualizado com sucesso.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await deleteContent(deletingItem.id);
      setDeletingItem(null);
      showToast('Conteúdo excluído da biblioteca.');
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
  };

  const typePills: Array<{ value: 'all' | 'text' | 'link' | 'pdf'; label: string }> = [
    { value: 'all', label: 'Todos' },
    { value: 'text', label: 'Texto' },
    { value: 'link', label: 'Link' },
    { value: 'pdf', label: 'PDF' },
  ];

  return (
    <PageWrapperStl>
      <PageHeaderStl>
        <div>
          <TitleRowStl>
            <TitleStl>Biblioteca</TitleStl>
            <TrailBadgeStl
              $accent={showAllTracks ? undefined : trackMeta.accent}
              $accentSoft={showAllTracks ? undefined : trackMeta.accentSoft}
            >
              <PulseDotStl style={{ background: showAllTracks ? '#10b981' : trackMeta.accent }} />
              {showAllTracks ? 'Todas as trilhas' : `${trackMeta.icon} ${trackMeta.label}`}
            </TrailBadgeStl>
          </TitleRowStl>
          <SubtitleStl>
            {showAllTracks
              ? 'Visualizando materiais de todas as trilhas de estudo.'
              : `${trackMeta.subtitle} · Gerencie materiais, apostilas e revisões desta trilha.`}
          </SubtitleStl>
        </div>

        <AddButtonStl to="/biblioteca/novo">
          <PlusIcon size={16} />
          <span>Adicionar Conteúdo</span>
        </AddButtonStl>
      </PageHeaderStl>

      {stats && (
        <KpiGridStl aria-label="Resumo da Biblioteca">
          <KpiCardStl>
            <KpiTopStl>
              <KpiLabelStl>Conteúdos</KpiLabelStl>
              <KpiIconBoxStl $bg="rgba(148, 163, 184, 0.14)" $color="#94a3b8">
                <LayersIcon size={16} />
              </KpiIconBoxStl>
            </KpiTopStl>
            <KpiValueRowStl>
              <KpiValueStl>{stats.total}</KpiValueStl>
              <KpiUnitStl>itens</KpiUnitStl>
            </KpiValueRowStl>
          </KpiCardStl>

          <KpiCardStl>
            <KpiTopStl>
              <KpiLabelStl>Flashcards</KpiLabelStl>
              <KpiIconBoxStl $bg="rgba(16, 185, 129, 0.12)" $color="#10b981">
                <SparklesIcon size={16} />
              </KpiIconBoxStl>
            </KpiTopStl>
            <KpiValueRowStl>
              <KpiValueStl $color="#34d399">{stats.totalFlashcards}</KpiValueStl>
              <KpiUnitStl>cards</KpiUnitStl>
            </KpiValueRowStl>
          </KpiCardStl>

          <KpiCardStl>
            <KpiTopStl>
              <KpiLabelStl>PDFs</KpiLabelStl>
              <KpiIconBoxStl $bg="rgba(6, 182, 212, 0.12)" $color="#06b6d4">
                <FileTextIcon size={16} />
              </KpiIconBoxStl>
            </KpiTopStl>
            <KpiValueRowStl>
              <KpiValueStl $color="#22d3ee">{stats.byType.pdf || 0}</KpiValueStl>
              <KpiUnitStl>docs</KpiUnitStl>
            </KpiValueRowStl>
          </KpiCardStl>

          <KpiCardStl>
            <KpiTopStl>
              <KpiLabelStl>Links</KpiLabelStl>
              <KpiIconBoxStl $bg="rgba(99, 102, 241, 0.14)" $color="#818cf8">
                <Link2Icon size={16} />
              </KpiIconBoxStl>
            </KpiTopStl>
            <KpiValueRowStl>
              <KpiValueStl $color="#818cf8">{stats.byType.link || 0}</KpiValueStl>
              <KpiUnitStl>guias</KpiUnitStl>
            </KpiValueRowStl>
          </KpiCardStl>

          <KpiCardStl $spanFullMobile>
            <KpiTopStl>
              <KpiLabelStl>Textos</KpiLabelStl>
              <KpiIconBoxStl $bg="rgba(245, 158, 11, 0.12)" $color="#f59e0b">
                <AlignLeftIcon size={16} />
              </KpiIconBoxStl>
            </KpiTopStl>
            <KpiValueRowStl>
              <KpiValueStl $color="#fbbf24">{stats.byType.text || 0}</KpiValueStl>
              <KpiUnitStl>notas</KpiUnitStl>
            </KpiValueRowStl>
          </KpiCardStl>
        </KpiGridStl>
      )}

      {loading ? (
        <EmptyBoxStl role="status">
          <EmptyTitleStl>Carregando biblioteca...</EmptyTitleStl>
        </EmptyBoxStl>
      ) : contents.length === 0 ? (
        <EmptyBoxStl>
          <EmptyIconCircleStl>
            <LayersIcon size={22} />
          </EmptyIconCircleStl>
          <EmptyTitleStl>Biblioteca vazia</EmptyTitleStl>
          <EmptyDescStl>
            Comece adicionando seu primeiro conteúdo: PDFs de guias de estudo, links do Microsoft Learn ou suas próprias anotações.
          </EmptyDescStl>
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
            <AddButtonStl to="/biblioteca/novo">
              <PlusIcon size={16} />
              <span>Adicionar Primeiro Conteúdo</span>
            </AddButtonStl>
          </div>
        </EmptyBoxStl>
      ) : (
        <>
          <ToolbarStl aria-label="Filtros e Busca">
            <SearchBoxStl>
              <SearchIconWrapStl>
                <SearchIcon size={16} />
              </SearchIconWrapStl>
              <SearchInputStl
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por título, tags ou certificação (ex: Azure, AI-200)..."
                aria-label="Buscar conteúdos"
              />
              {search && (
                <ClearSearchBtnStl
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Limpar busca"
                >
                  <XCircleIcon size={16} />
                </ClearSearchBtnStl>
              )}
            </SearchBoxStl>

            <ControlsGroupStl>
              <PillsGroupStl role="group" aria-label="Escopo da trilha">
                <FilterPillStl
                  type="button"
                  $active={!showAllTracks}
                  onClick={() => setShowAllTracks(false)}
                >
                  {trackMeta.icon} {trackMeta.shortLabel}
                </FilterPillStl>
                <FilterPillStl
                  type="button"
                  $active={showAllTracks}
                  onClick={() => setShowAllTracks(true)}
                >
                  Todas
                </FilterPillStl>
              </PillsGroupStl>

              <PillsGroupStl role="group" aria-label="Filtrar por tipo">
                {typePills.map((pill) => (
                  <FilterPillStl
                    key={pill.value}
                    type="button"
                    $active={typeFilter === pill.value}
                    onClick={() => setTypeFilter(pill.value)}
                  >
                    {pill.label}
                  </FilterPillStl>
                ))}
              </PillsGroupStl>

              <SortSelectStl
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'recent' | 'cards_desc' | 'mastery_desc' | 'az')
                }
                aria-label="Ordenar por"
              >
                <option value="recent">Mais recentes</option>
                <option value="cards_desc">Mais flashcards</option>
                <option value="mastery_desc">Maior domínio</option>
                <option value="az">Ordem A–Z</option>
              </SortSelectStl>

              <ViewSwitcherStl role="group" aria-label="Alternar visualização">
                <ViewBtnStl
                  type="button"
                  $active={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  title="Visualização em Grade"
                  aria-label="Visualização em Grade"
                >
                  <LayoutGridIcon size={16} />
                </ViewBtnStl>
                <ViewBtnStl
                  type="button"
                  $active={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                  title="Visualização em Lista"
                  aria-label="Visualização em Lista"
                >
                  <ListIcon size={16} />
                </ViewBtnStl>
              </ViewSwitcherStl>
            </ControlsGroupStl>
          </ToolbarStl>

          {filteredContents.length === 0 ? (
            <EmptyBoxStl>
              <EmptyIconCircleStl>
                <SearchXIcon size={22} />
              </EmptyIconCircleStl>
              <EmptyTitleStl>Nenhum conteúdo encontrado</EmptyTitleStl>
              <EmptyDescStl>
                Não encontramos materiais correspondentes aos filtros atuais. Tente limpar a busca ou adicionar um novo conteúdo.
              </EmptyDescStl>
              <ResetBtnStl type="button" onClick={resetFilters}>
                Limpar Filtros
              </ResetBtnStl>
            </EmptyBoxStl>
          ) : (
            <CardsGridStl $view={viewMode}>
              {filteredContents.map((content) => {
                const pendingCards = Math.max(0, content.flashcardsCount - content.reviewedCount);
                const lastStudiedLabel = content.lastStudied
                  ? new Date(content.lastStudied).toLocaleDateString('pt-BR')
                  : 'Nunca';
                const primaryTag = content.tags[0] || trackMeta.shortLabel;
                const itemTrackMeta = STUDY_TRACKS[content.studyTrack ?? 'AI-200'];

                if (viewMode === 'list') {
                  return (
                    <StudyCardStl key={content.id} $view="list">
                      <CardMainStl $view="list">
                        <BadgesRowStl $list>
                          <TrackCardBadgeStl $accent={itemTrackMeta.accent} $accentSoft={itemTrackMeta.accentSoft}>
                            <span aria-hidden="true">{itemTrackMeta.icon}</span>
                            {itemTrackMeta.shortLabel}
                          </TrackCardBadgeStl>
                          <TypeBadgeStl $type={content.type}>
                            <TypeIcon type={content.type} />
                            {getTypeLabel(content.type)}
                          </TypeBadgeStl>
                          <TagPillStl>{primaryTag}</TagPillStl>
                        </BadgesRowStl>
                        <CardTitleStl $list>{content.title}</CardTitleStl>
                        <MetaRowStl>
                          <MetaItemStl>
                            <span style={{ color: '#fb7185', display: 'inline-flex' }}>
                              <LayersIcon size={14} />
                            </span>
                            {content.flashcardsCount} cards
                          </MetaItemStl>
                          <MetaItemStl>
                            <span style={{ color: '#34d399', display: 'inline-flex' }}>
                              <CheckSquareIcon size={14} />
                            </span>
                            {content.reviewedCount} revisados
                          </MetaItemStl>
                          <MetaItemStl>
                            <ClockIcon size={14} />
                            {lastStudiedLabel}
                          </MetaItemStl>
                        </MetaRowStl>
                      </CardMainStl>

                      <ListRightGroupStl>
                        <ProgressSectionStl $list>
                          <ProgressLabelsStl>
                            <span>
                              Domínio: <strong>{content.mastery}%</strong>
                            </span>
                            <span>{pendingCards} pendentes</span>
                          </ProgressLabelsStl>
                          <ProgressTrackStl>
                            <ProgressFillStl $progress={content.mastery} />
                          </ProgressTrackStl>
                        </ProgressSectionStl>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <StudyLinkBtnStl to={`/estudo?content=${content.id}`}>
                            <PlayIcon size={13} />
                            <span>Estudar</span>
                          </StudyLinkBtnStl>
                          <GhostActionBtnStl
                            type="button"
                            onClick={() => openEditModal(content)}
                            title="Editar"
                            aria-label={`Editar ${content.title}`}
                          >
                            <PencilIcon size={15} />
                          </GhostActionBtnStl>
                          <DangerActionBtnStl
                            type="button"
                            onClick={() => setDeletingItem(content)}
                            title="Excluir"
                            aria-label={`Excluir ${content.title}`}
                          >
                            <Trash2Icon size={15} />
                          </DangerActionBtnStl>
                        </div>
                      </ListRightGroupStl>
                    </StudyCardStl>
                  );
                }

                return (
                  <StudyCardStl key={content.id} $view="grid">
                    <CardMainStl $view="grid">
                      <BadgesRowStl>
                        <TrackCardBadgeStl $accent={itemTrackMeta.accent} $accentSoft={itemTrackMeta.accentSoft}>
                          <span aria-hidden="true">{itemTrackMeta.icon}</span>
                          {itemTrackMeta.shortLabel}
                        </TrackCardBadgeStl>
                        <TypeBadgeStl $type={content.type}>
                          <TypeIcon type={content.type} />
                          {getTypeLabel(content.type)}
                        </TypeBadgeStl>
                        <TagPillStl>{primaryTag}</TagPillStl>
                      </BadgesRowStl>

                      <CardTitleStl>{content.title}</CardTitleStl>

                      <MetaRowStl>
                        <MetaItemStl>
                          <span style={{ color: '#fb7185', display: 'inline-flex' }}>
                            <LayersIcon size={14} />
                          </span>
                          {content.flashcardsCount} cards
                        </MetaItemStl>
                        <MetaItemStl>
                          <span style={{ color: '#34d399', display: 'inline-flex' }}>
                            <CheckSquareIcon size={14} />
                          </span>
                          {content.reviewedCount} revisados
                        </MetaItemStl>
                        <MetaItemStl>
                          <ClockIcon size={14} />
                          {lastStudiedLabel}
                        </MetaItemStl>
                      </MetaRowStl>

                      <ProgressSectionStl>
                        <ProgressLabelsStl>
                          <span>
                            Domínio: <strong>{content.mastery}%</strong>
                          </span>
                          <span>{pendingCards} pendentes</span>
                        </ProgressLabelsStl>
                        <ProgressTrackStl>
                          <ProgressFillStl $progress={content.mastery} />
                        </ProgressTrackStl>
                      </ProgressSectionStl>
                    </CardMainStl>

                    <CardFooterStl>
                      <StudyLinkBtnStl to={`/estudo?content=${content.id}`}>
                        <BookOpenIcon size={14} />
                        <span>Estudar</span>
                      </StudyLinkBtnStl>
                      <GhostActionBtnStl type="button" onClick={() => openEditModal(content)}>
                        Editar
                      </GhostActionBtnStl>
                      <DangerActionBtnStl type="button" onClick={() => setDeletingItem(content)}>
                        <Trash2Icon size={14} />
                        <span>Excluir</span>
                      </DangerActionBtnStl>
                    </CardFooterStl>
                  </StudyCardStl>
                );
              })}
            </CardsGridStl>
          )}
        </>
      )}

      {editingItem && (
        <ModalBackdropStl role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
          <ModalCardStl>
            <ModalHeaderStl>
              <ModalTitleStl id="edit-modal-title">Editar Conteúdo</ModalTitleStl>
              <GhostActionBtnStl
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Fechar modal"
              >
                <XIcon size={18} />
              </GhostActionBtnStl>
            </ModalHeaderStl>
            <ModalFormStl onSubmit={handleSaveEdit}>
              <div>
                <FieldLabelStl htmlFor="edit-title">Título do Material</FieldLabelStl>
                <FieldInputStl
                  id="edit-title"
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div>
                <FieldLabelStl htmlFor="edit-track">Campo de Estudo (Trilha)</FieldLabelStl>
                <FieldSelectStl
                  id="edit-track"
                  value={editTrack}
                  onChange={(e) => setEditTrack(e.target.value as StudyTrackId)}
                >
                  {STUDY_TRACK_LIST.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.icon} {t.label} — {t.subtitle}
                    </option>
                  ))}
                </FieldSelectStl>
              </div>
              <div>
                <FieldLabelStl htmlFor="edit-tags">Tags / Certificação (separadas por vírgula)</FieldLabelStl>
                <FieldInputStl
                  id="edit-tags"
                  type="text"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="Ex: AI-200, Azure"
                />
              </div>
              <ModalFooterStl>
                <GhostActionBtnStl type="button" onClick={() => setEditingItem(null)}>
                  Cancelar
                </GhostActionBtnStl>
                <PrimaryModalBtnStl type="submit" disabled={savingEdit}>
                  {savingEdit ? 'Salvando...' : 'Salvar Conteúdo'}
                </PrimaryModalBtnStl>
              </ModalFooterStl>
            </ModalFormStl>
          </ModalCardStl>
        </ModalBackdropStl>
      )}

      {deletingItem && (
        <ModalBackdropStl role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <ModalCardStl $maxWidth="380px" style={{ padding: 24, textAlign: 'center' }}>
            <EmptyIconCircleStl style={{ background: 'rgba(244, 63, 94, 0.12)', color: '#f43f5e' }}>
              <Trash2Icon size={22} />
            </EmptyIconCircleStl>
            <ModalTitleStl id="delete-modal-title" style={{ fontSize: 16 }}>
              Excluir conteúdo?
            </ModalTitleStl>
            <EmptyDescStl style={{ fontSize: 12, marginTop: 8 }}>
              Esta ação removerá <strong>{deletingItem.title}</strong> e seus flashcards associados da sua biblioteca.
            </EmptyDescStl>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 20 }}>
              <GhostActionBtnStl type="button" onClick={() => setDeletingItem(null)}>
                Cancelar
              </GhostActionBtnStl>
              <DangerActionBtnStl type="button" onClick={handleConfirmDelete} disabled={deleting}>
                {deleting ? 'Excluindo...' : 'Sim, Excluir'}
              </DangerActionBtnStl>
            </div>
          </ModalCardStl>
        </ModalBackdropStl>
      )}

      {toastMsg && <ToastStl role="status">{toastMsg}</ToastStl>}
    </PageWrapperStl>
  );
}
