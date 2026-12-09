import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../components/layout/MainLayout';

const Login = lazy(() => import('../pages/Login').then((m) => ({ default: m.Login })));
const Dashboard = lazy(() => import('../pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Biblioteca = lazy(() => import('../pages/Biblioteca').then((m) => ({ default: m.Biblioteca })));
const NovoConteudo = lazy(() => import('../pages/NovoConteudo').then((m) => ({ default: m.NovoConteudo })));
const EstudoDiario = lazy(() => import('../pages/EstudoDiario').then((m) => ({ default: m.EstudoDiario })));
const Configuracoes = lazy(() => import('../pages/Configuracoes').then((m) => ({ default: m.Configuracoes })));
const Atividade = lazy(() => import('../pages/Atividade').then((m) => ({ default: m.Atividade })));

const LoadingContainerStl = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.base};
`;

function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingContainerStl>Carregando SafeZone Studies...</LoadingContainerStl>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingContainerStl>Carregando página...</LoadingContainerStl>}>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/biblioteca" element={<Biblioteca />} />
            <Route path="/biblioteca/novo" element={<NovoConteudo />} />
            <Route path="/estudo" element={<EstudoDiario />} />
            <Route path="/config" element={<Configuracoes />} />
            <Route path="/atividade" element={<Atividade />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}