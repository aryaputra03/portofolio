import { BrowserRouter } from 'react-router-dom';
import { AnalyticsHost } from '@/components/layout/AnalyticsHost';
import { AppRoutes } from '@/router';

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <AnalyticsHost />
    </BrowserRouter>
  );
}
