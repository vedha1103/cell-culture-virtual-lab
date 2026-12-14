import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { LandingPage } from '@/pages/LandingPage';

const VirtualLabPage = lazy(() =>
  import('@/pages/VirtualLabPage').then((m) => ({ default: m.VirtualLabPage }))
);

function RouteFallback() {
  return (
    <div className="w-screen h-screen bg-[#F7F9FB] flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0F2A4A] border-t-transparent animate-spin mx-auto mb-3" />
        <p className="text-xs font-medium text-[#64748B]">Loading Cleanroom Engine…</p>
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/lab" element={<VirtualLabPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
