import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Loading from '../components/Loading';
import { pages as P } from './routes';

// The route table. <Layout> is a "layout route": every child renders inside its <Outlet />.
// Router (BrowserRouter / MemoryRouter) and the context providers are added by the caller
// (main.jsx in the app, test helpers in tests) so App stays easy to test.
export default function App() {
  return (
    <Suspense fallback={<div className="container section"><Loading label="Loading page…" /></div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<P.Home />} />
          <Route path="about" element={<P.About />} />

          {/* donors: list, create, dynamic detail, protected edit */}
          <Route path="donors" element={<P.FindDonors />} />
          <Route path="donors/:donorId" element={<P.DonorDetail />} />
          <Route path="donors/:donorId/edit" element={<ProtectedRoute><P.DonorEdit /></ProtectedRoute>} />
          <Route path="register-donor" element={<P.DonorRegistration />} />

          <Route path="requests" element={<P.BloodRequest />} />
          <Route path="blood-banks" element={<P.BloodBanks />} />
          <Route path="camps" element={<P.Camps />} />
          <Route path="compatibility" element={<P.Compatibility />} />
          <Route path="eligibility" element={<P.Eligibility />} />
          <Route path="gallery" element={<P.Gallery />} />
          <Route path="faq" element={<P.FAQ />} />
          <Route path="contact" element={<P.Contact />} />
          <Route path="login" element={<P.Login />} />
          <Route path="signup" element={<P.Signup />} />

          {/* nested + protected: one guard covers every /dashboard/* page */}
          <Route path="dashboard" element={<ProtectedRoute><P.DashboardLayout /></ProtectedRoute>}>
            <Route index element={<P.DashboardOverview />} />
            <Route path="profile" element={<P.DashboardProfile />} />
          </Route>

          <Route path="*" element={<P.NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
