import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import OpportunityDetailPage from '../pages/OpportunityDetailPage';
import OpportunitiesPage from '../pages/OpportunitiesPage';
import ReviewQueuePage from '../pages/ReviewQueuePage';
import ScanManagementPage from '../pages/ScanManagementPage';
import SettingsPage from '../pages/SettingsPage';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"                   element={<DashboardPage />} />
        <Route path="/opportunities"      element={<OpportunitiesPage />} />
        <Route path="/opportunities/:id"  element={<OpportunityDetailPage />} />
        <Route path="/settings"           element={<SettingsPage />} />
        <Route path="/scans"              element={<ScanManagementPage />} />
        <Route path="/review"             element={<ReviewQueuePage />} />
      </Routes>
    </BrowserRouter>
  );
}
