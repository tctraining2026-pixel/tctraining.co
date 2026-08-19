import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SiteProvider } from "./context/SiteContext";
import { AdminProvider } from "./admin/context";
import { AdminLayout } from "./admin/AdminLayout";
import { AdminForgot, AdminLogin, AdminRegister } from "./admin/pages/Auth";
import { DashboardPage } from "./admin/pages/Dashboard";
import { AnalyticsPage } from "./admin/pages/Analytics";
import { TrackingPage } from "./admin/pages/Tracking";
import { AlertsPage } from "./admin/pages/Monitor";
import { ErrorsPage } from "./admin/pages/Errors";
import { NotificationsPage } from "./admin/pages/Notifications";
import { BlogAdmin } from "./admin/pages/Blog";
import { MenusPage } from "./admin/pages/Menus";
import { PagesAdmin } from "./admin/pages/Pages";
import { TemplatesPage } from "./admin/pages/Templates";
import { AdsPage } from "./admin/pages/Ads";
import { MediaPage } from "./admin/pages/Media";
import { CloudflarePage } from "./admin/pages/Seo";
import { SecurityPage } from "./admin/pages/Security";
import { SettingsPage } from "./admin/pages/Settings";
import { SeoPage } from "./admin/pages/SeoHub";
import { RobotsPage } from "./admin/pages/Robots";
import { SitemapPage } from "./admin/pages/Sitemap";
import { RedirectsPage } from "./admin/pages/Redirects";
import { ProfilePage } from "./admin/pages/Users";
import { UsersPage } from "./admin/pages/UsersHub";
import { RolesPage } from "./admin/pages/Roles";
import { TicketsPage } from "./admin/pages/Tickets";
import { Layout } from "./components/Layout";
import { About } from "./pages/About";
import { Contact } from "./pages/Contact";
import { Home } from "./pages/Home";
import { Methodology } from "./pages/Methodology";
import { Programs } from "./pages/Programs";
import { Sectors } from "./pages/Sectors";
import { Services } from "./pages/Services";
import { BlogIndex, BlogPost, CustomPublicPage, NotFoundPage, PublicRedirects } from "./pages/PublicExtras";

export default function App() {
  return (
    <AdminProvider>
      <SiteProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/register" element={<AdminRegister />} />
            <Route path="/admin/forgot" element={<AdminForgot />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="tracking" element={<TrackingPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="alerts" element={<AlertsPage />} />
              <Route path="errors" element={<ErrorsPage />} />
              <Route path="pages" element={<PagesAdmin />} />
              <Route path="templates" element={<TemplatesPage />} />
              <Route path="menus" element={<MenusPage />} />
              <Route path="blog" element={<BlogAdmin />} />
              <Route path="ads" element={<AdsPage />} />
              <Route path="media" element={<MediaPage />} />
              <Route path="seo" element={<SeoPage />} />
              <Route path="robots" element={<RobotsPage />} />
              <Route path="sitemap" element={<SitemapPage />} />
              <Route path="redirects" element={<RedirectsPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="roles" element={<RolesPage />} />
              <Route path="tickets" element={<TicketsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="security" element={<SecurityPage />} />
              <Route path="cloudflare" element={<CloudflarePage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="*" element={<DashboardPage />} />
            </Route>

            <Route element={<PublicRedirects />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/methodology" element={<Methodology />} />
                <Route path="/programs" element={<Programs />} />
                <Route path="/sectors" element={<Sectors />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/blog" element={<BlogIndex />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/p/:slug" element={<CustomPublicPage />} />
                <Route path="/ksa" element={<Navigate to="/contact" replace />} />
                <Route path="/egypt" element={<Navigate to="/contact" replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </SiteProvider>
    </AdminProvider>
  );
}
