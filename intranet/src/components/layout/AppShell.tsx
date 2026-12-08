import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { MobileNav } from '@/components/layout/MobileNav';
import { MoreSheet } from '@/components/layout/MoreSheet';
import { NotificationsPanel } from '@/components/layout/NotificationsPanel';
import { RoleSwitcherDialog } from '@/components/layout/RoleSwitcherDialog';

export function AppShell() {
  const location = useLocation();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMoreOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <Sidebar onSwitchRole={() => setRoleOpen(true)} />
      <div className="lg:pl-64 print:pl-0">
        <Topbar
          onOpenNotifications={() => setNotificationsOpen(true)}
          onSwitchRole={() => setRoleOpen(true)}
        />
        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-4 sm:px-6 lg:pb-12 lg:pt-8 print:max-w-none print:px-0 print:py-0">
          <Outlet />
        </main>
      </div>

      <MobileNav onOpenMore={() => setMoreOpen(true)} />
      <NotificationsPanel open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
      <MoreSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        onSwitchRole={() => {
          setMoreOpen(false);
          setRoleOpen(true);
        }}
      />
      <RoleSwitcherDialog open={roleOpen} onClose={() => setRoleOpen(false)} />
    </div>
  );
}