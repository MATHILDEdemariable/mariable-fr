
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { useWeddingScope } from '@/hooks/useWeddingScope';

interface WeddingCoordination {
  id: string;
  title: string;
  description?: string;
  wedding_date?: string;
  wedding_location?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

interface UseMonJourMCoordinationReturn {
  coordination: WeddingCoordination | null;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;
  refreshCoordination: () => Promise<void>;
  initializeCoordination: () => Promise<WeddingCoordination | null>;
}

// Cache simple pour éviter les re-appels
const coordinationCache = new Map<string, WeddingCoordination>();

export const useMonJourMCoordination = (): UseMonJourMCoordinationReturn => {
  const [coordination, setCoordination] = useState<WeddingCoordination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { weddingId } = useWeddingScope();

  // Ref pour éviter les setState sur composant démonté
  const mountedRef = useRef(true);
  const retryCountRef = useRef(0);

  // Cleanup function
  useEffect(() => {
    // Remis à vrai à chaque montage : React remonte les effets une seconde fois en développement
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const initializeCoordination = useCallback(async (): Promise<WeddingCoordination | null> => {
    if (isInitializing || coordination) return coordination;

    try {
      setIsInitializing(true);
      setError(null);
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!mountedRef.current) return null;
      
      if (!user) {
        // Rediriger silencieusement vers login sans afficher d'erreur/toast rouge
        if (mountedRef.current) {
          setIsLoading(false);
          setIsInitializing(false);
        }
        navigate('/login', { state: { from: location.pathname } });
        return null;
      }

      console.log('🚀 useMonJourMCoordination: Initializing coordination for user:', user.id);

      const cacheKey = `${user.id}:${weddingId ?? 'default'}`;

      // Vérifier le cache d'abord
      const cachedCoordination = coordinationCache.get(cacheKey);
      if (cachedCoordination) {
        console.log('📦 useMonJourMCoordination: Using cached coordination');
        if (mountedRef.current) {
          setCoordination(cachedCoordination);
          setIsLoading(false);
        }
        return cachedCoordination;
      }

      // Vérifier si une coordination existe déjà - prendre la plus récente
      // Mariage partagé (pro + mariés) : on cherche par mariage, quel que soit l'auteur
      let fetchQuery: any = supabase
        .from('wedding_coordination')
        .select('id, title, description, wedding_date, wedding_location, user_id, created_at, updated_at')
        .order('created_at', { ascending: false })
        .limit(1);

      fetchQuery = weddingId ? fetchQuery.eq('wedding_id', weddingId) : fetchQuery.eq('user_id', user.id);

      const { data: existingCoordinations, error: fetchError } = await fetchQuery;

      if (!mountedRef.current) return null;
      
      if (fetchError) {
        console.error('❌ Error fetching coordination:', fetchError);
        throw fetchError;
      }

      let activeCoordination: WeddingCoordination;

      if (existingCoordinations && existingCoordinations.length > 0) {
        activeCoordination = existingCoordinations[0];
        console.log('✅ useMonJourMCoordination: Found existing coordination:', activeCoordination.id);
      } else {
        // Créer une nouvelle coordination
        console.log('🆕 useMonJourMCoordination: Creating new coordination...');
        const insertPayload: any = {
          user_id: user.id,
          title: 'Mon Mariage',
          description: 'Organisation de mon mariage'
        };
        if (weddingId) insertPayload.wedding_id = weddingId;

        const { data: newCoordination, error: createError } = await supabase
          .from('wedding_coordination')
          .insert(insertPayload)
          .select()
          .single();

        if (!mountedRef.current) return null;

        if (createError) {
          console.error('❌ Error creating coordination:', createError);
          throw createError;
        }

        activeCoordination = newCoordination as WeddingCoordination;
        console.log('✅ useMonJourMCoordination: Created new coordination:', activeCoordination.id);
      }

      // Mettre en cache
      coordinationCache.set(cacheKey, activeCoordination);

      if (mountedRef.current) {
        setCoordination(activeCoordination);
        setIsLoading(false);
      }
      
      return activeCoordination;
    } catch (error: any) {
      if (!mountedRef.current) {
        return null;
      }
      
      console.error('❌ useMonJourMCoordination: Error initializing coordination:', error);
      
      if (mountedRef.current) {
        retryCountRef.current += 1;
        // Échec souvent transitoire (session pas encore prête) : relance silencieuse, message calme seulement si ça persiste
        if (retryCountRef.current <= 2) {
          setTimeout(() => {
            if (mountedRef.current) {
              initializeCoordination();
            }
          }, 1500);
        } else {
          setError(error.message || 'Erreur d\'initialisation');
          setIsLoading(false);
          toast({
            title: "Petit problème de connexion",
            description: "Merci de recharger la page.",
          });
        }
      }
      
      throw error;
    } finally {
      if (mountedRef.current) {
        setIsInitializing(false);
      }
    }
  }, [coordination, isInitializing, toast, weddingId]);

  const refreshCoordination = useCallback(async () => {
    if (!coordination || !mountedRef.current) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('wedding_coordination')
        .select('id, title, description, wedding_date, wedding_location, user_id, created_at, updated_at')
        .eq('id', coordination.id)
        .single();

      if (!mountedRef.current) return;

      if (error) throw error;
      
      // Mettre à jour le cache
      const refreshed = data as WeddingCoordination;
      coordinationCache.set(`${refreshed.user_id}:${weddingId ?? 'default'}`, refreshed);
      
      setCoordination(refreshed);
      console.log('🔄 useMonJourMCoordination: Coordination refreshed');
    } catch (error: any) {
      if (!mountedRef.current) return;
      
      console.error('❌ useMonJourMCoordination: Error refreshing coordination:', error);
      setError(error.message || 'Erreur de rafraîchissement');
      
      toast({
        title: "Erreur",
        description: "Impossible de rafraîchir les données",
        variant: "destructive",
      });
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [coordination, toast, weddingId]);

  // Changement de mariage : on repart sur la coordination correspondante
  useEffect(() => {
    setCoordination(null);
  }, [weddingId]);


  // Auto-initialisation avec cleanup
  useEffect(() => {
    if (!coordination && !isInitializing && mountedRef.current) {
      const initialize = async () => {
        try {
          await initializeCoordination();
        } catch (error) {
          console.error('useMonJourMCoordination: Auto-initialization failed:', error);
        }
      };

      // Délai pour éviter les appels trop rapides
      const timeoutId = setTimeout(initialize, 100);
      
      return () => {
        clearTimeout(timeoutId);
      };
    }
    return undefined;
  }, [coordination, isInitializing, initializeCoordination]);

  return {
    coordination,
    isLoading,
    isInitializing,
    error,
    refreshCoordination,
    initializeCoordination
  };
};
