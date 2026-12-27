
import React, { useEffect } from 'react';
import { useNavigate, useLocation } from '@/lib/router-compat';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { useToast } from '@/components/ui/use-toast';
import { useReaderMode } from '@/contexts/ReaderModeContext';

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { isReaderMode, shareToken } = useReaderMode();

  useEffect(() => {
    // If in reader mode, skip authentication check
    if (isReaderMode && shareToken) return;
    
    const checkAuth = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session) {
        navigate('/login', { state: { redirectAfterLogin: location.pathname } });
      }
    };

    checkAuth();
  }, [navigate, location.pathname, toast, isReaderMode, shareToken]);

  return (
    <>
      <Helmet>
        <title>Dashboard | Mariable</title>
        <meta name="description" content="Tableau de bord utilisateur Mariable" />
      </Helmet>

      {/* Sous-pages : src/routes/dashboard/* (affichées par <Outlet /> dans DashboardLayout) */}
      <DashboardLayout />
    </>
  );
};

export default UserDashboard;
