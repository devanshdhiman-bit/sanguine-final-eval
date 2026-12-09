import { lazy } from 'react';

// React.lazy = code splitting: each page becomes its own JS file, downloaded only when visited.
// Small, always-needed pages (Home) are lazy too so the first load stays light.
export const pages = {
  Home: lazy(() => import('../pages/HomePage')),
  About: lazy(() => import('../pages/AboutPage')),
  FindDonors: lazy(() => import('../pages/FindDonorsPage')),
  DonorDetail: lazy(() => import('../pages/DonorDetailPage')),
  DonorRegistration: lazy(() => import('../pages/DonorRegistrationPage')),
  DonorEdit: lazy(() => import('../pages/DonorEditPage')),
  BloodRequest: lazy(() => import('../pages/BloodRequestPage')),
  BloodBanks: lazy(() => import('../pages/BloodBanksPage')),
  Camps: lazy(() => import('../pages/CampsPage')),
  Compatibility: lazy(() => import('../pages/CompatibilityPage')),
  Eligibility: lazy(() => import('../pages/EligibilityPage')),
  Gallery: lazy(() => import('../pages/GalleryPage')),
  FAQ: lazy(() => import('../pages/FAQPage')),
  Contact: lazy(() => import('../pages/ContactPage')),
  Login: lazy(() => import('../pages/LoginPage')),
  Signup: lazy(() => import('../pages/SignupPage')),
  DashboardLayout: lazy(() => import('../pages/dashboard/DashboardLayout')),
  DashboardOverview: lazy(() => import('../pages/dashboard/DashboardOverview')),
  DashboardProfile: lazy(() => import('../pages/dashboard/DashboardProfile')),
  NotFound: lazy(() => import('../pages/NotFoundPage')),
};
