
import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, Save, Download, ShoppingCart, Lock, Package, Upload } from 'lucide-react';
import ExcelImportDialog from '@/components/import/ExcelImportDialog';
import { budgetImport, matchBudgetCategory } from '@/lib/importModules';
import { parseAmount } from '@/lib/excelImport';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { exportBudgetToPDF } from '@/services/budgetExportService';
import { useUserProfile } from '@/hooks/useUserProfile';
import { usePremiumAction } from '@/hooks/usePremiumAction';
import PremiumModal from '@/components/premium/PremiumModal';
import { useCart } from '@/components/cart/CartProvider';
import { mapCartCategoryToBudget } from '@/utils/categoryMapping';
import { useWedding } from '@/contexts/WeddingContext';
import { useWeddingScope } from '@/hooks/useWeddingScope';
import { useMonJourMCoordination } from '@/hooks/useMonJourMCoordination';
import { CATALOG_TO_BUDGET_CATEGORY } from '@/data/constants';
import PaymentScheduleDialog, { paidFromSchedule, type PaymentSchedule } from '@/components/dashboard/budget/PaymentScheduleDialog';
import { CalendarClock } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import ImportFromCatalogDialog, { type CatalogImportSelection } from '@/components/dashboard/catalog/ImportFromCatalogDialog';

// Type for budget category
interface BudgetItem {
  id: string;
  name: string;
  unit_price: number;
  quantity: number;
  estimated: number;
  actual: number;
  deposit: number;
  remaining: number;
  payment_note: string;
  payment_schedule?: PaymentSchedule;
}

interface BudgetCategory {
  name: string;
  items: BudgetItem[];
  totalEstimated: number;
  totalActual: number;
  totalDeposit: number;
  totalRemaining: number;
}

// Type for database budget detail item
interface BudgetDetailDB {
  id: string;
  user_id: string;
  category_name: string;
  item_id: string;
  item_name: string;
  unit_price: number;
  quantity: number;
  estimated: number;
  actual: number;
  deposit: number;
  remaining: number;
  payment_note: string;
  created_at: string;
  updated_at: string;
}

// Default categories with proper initialization of all required properties
const DEFAULT_CATEGORIES: BudgetCategory[] = [
  { name: 'Lieu de réception', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Traiteur & Boissons', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Tenues & Accessoires', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Décoration & Fleurs', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Photo & Vidéo', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Musique & Animation', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Transport', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Papeterie', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Cadeaux', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
  { name: 'Divers', items: [], totalEstimated: 0, totalActual: 0, totalDeposit: 0, totalRemaining: 0 },
];

interface DetailedBudgetProps {
  /** Éléments sélectionnés dans l'onglet Catalogue, à ajouter au budget */
  pendingCatalogSelections?: CatalogImportSelection[];
  onPendingCatalogConsumed?: () => void;
}

const DetailedBudget: React.FC<DetailedBudgetProps> = ({
  pendingCatalogSelections = [],
  onPendingCatalogConsumed,
}) => {
  const { t, i18n } = useTranslation('budget');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isPremium: isPremiumProfile, loading: loadingProfile } = useUserProfile();
  const { isWeddingCollaborator } = useWedding();
  // Le couple invité par son wedding planner modifie librement le budget partagé
  const isPremium = isPremiumProfile || isWeddingCollaborator;
  const { items: cartItems } = useCart();
  const { weddingId } = useWeddingScope();
  const [isExcelImportOpen, setIsExcelImportOpen] = useState(false);

  // Import Excel du budget : catégorie libre rattachée à une catégorie Mariable (sinon « Divers »)
  const handleExcelBudgetImport = async (rows: Record<string, string>[]) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) throw new Error('Utilisateur non connecté');
    const records = rows.map((r) => {
      const estimated = parseAmount(r["estimated"]);
      const actual = parseAmount(r["actual"]);
      const deposit = parseAmount(r["deposit"]);
      return {
        user_id: userData.user!.id,
        wedding_id: weddingId || null,
        category_name: matchBudgetCategory(r["category"] ?? ""),
        item_id: crypto.randomUUID(),
        item_name: (r["item_name"] ?? "").slice(0, 200),
        estimated,
        actual,
        deposit,
        unit_price: estimated,
        quantity: 1,
        remaining: Math.max((actual || estimated) - deposit, 0),
        payment_note: r["note"] || null,
      };
    });
    if (records.length) {
      const { error } = await supabase.from('budgets_detail').insert(records);
      if (error) throw error;
    }
    await queryClient.invalidateQueries({ queryKey: ['budgetDetails'] });
    return records.length;
  };
  const { coordination: jourJCoordination } = useMonJourMCoordination();
  const [isPublishingEnvelopes, setIsPublishingEnvelopes] = useState(false);
  const isEnglishBudget = i18n.language.startsWith('en');
  const plannerFeeStorageKey = `mariable-planner-fee-${weddingId || 'perso'}`;
  const [plannerFee, setPlannerFee] = useState<{ mode: 'percent' | 'fixed'; value: number }>({ mode: 'percent', value: 0 });
  useEffect(() => {
    try {
      const saved = localStorage.getItem(plannerFeeStorageKey);
      setPlannerFee(saved ? JSON.parse(saved) : { mode: 'percent', value: 0 });
    } catch (error) {
      console.error('❌ load planner fee failed:', error);
    }
  }, [plannerFeeStorageKey]);
  const updatePlannerFee = (nextFee: { mode: 'percent' | 'fixed'; value: number }) => {
    setPlannerFee(nextFee);
    localStorage.setItem(plannerFeeStorageKey, JSON.stringify(nextFee));
  };
  const computePlannerFee = (baseTotal: number) =>
    plannerFee.mode === 'percent' ? (baseTotal * (plannerFee.value || 0)) / 100 : plannerFee.value || 0;
  const { 
    executeAction, 
    showPremiumModal, 
    closePremiumModal, 
    feature,
    description 
  } = usePremiumAction({
    feature: t('detailed.premiumFeature'),
    description: t('detailed.premiumDescription')
  });
  const [categories, setCategories] = useState<BudgetCategory[]>(DEFAULT_CATEGORIES);
  const [totalEstimated, setTotalEstimated] = useState(0);
  const [totalActual, setTotalActual] = useState(0);
  const [totalDeposit, setTotalDeposit] = useState(0);
  const [totalRemaining, setTotalRemaining] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [saveTimeouts, setSaveTimeouts] = useState<{ [key: string]: NodeJS.Timeout }>({});
  const [isCatalogImportOpen, setIsCatalogImportOpen] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState<{ categoryIndex: number; itemIndex: number } | null>(null);
  
  // Fetch detailed budget data from Supabase
  const { data: budgetDetailsData, isLoading: isLoadingDetails } = useQuery({
    queryKey: ['budgetDetails', weddingId],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");
      
      let query: any = supabase
        .from('budgets_detail')
        .select('*');

      
// Mariage partagé (mariés invités) : on filtre sur le mariage, pas sur l'auteur
if (weddingId) query = query.eq('wedding_id', weddingId);
else query = query.eq('user_id', userData.user.id);

      const { data, error } = await query;
        
      if (error) throw error;
      return data as BudgetDetailDB[];
    }
  });

  // Fetch budget data from Supabase for fallback
  const { data: budgetData } = useQuery({
    queryKey: ['budgetDashboard', weddingId],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");
      
      let query: any = supabase
        .from('budgets_dashboard')
        .select('*');

      
// Mariage partagé (mariés invités) : on filtre sur le mariage, pas sur l'auteur
if (weddingId) query = query.eq('wedding_id', weddingId);
else query = query.eq('user_id', userData.user.id);

      const { data, error } = await query.maybeSingle();
        
      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      
      return data;
    }
  });

  // Save individual budget item mutation with proper error handling
  const saveBudgetItemMutation = useMutation({
    mutationFn: async ({ item, categoryName }: { item: BudgetItem; categoryName: string }) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");

      const itemData: any = {
        user_id: userData.user.id,
        category_name: categoryName,
        item_id: item.id,
        item_name: item.name,
        unit_price: Number(item.unit_price) || 0,
        quantity: Number(item.quantity) || 1,
        estimated: Number(item.estimated) || 0,
        actual: Number(item.actual) || 0,
        deposit: Number(item.deposit) || 0,
        remaining: Number(item.remaining) || 0,
        payment_note: item.payment_note || '',
        payment_schedule: item.payment_schedule || {}
      };

      if (weddingId) itemData.wedding_id = weddingId;

      // Mariage partagé : la ligne peut appartenir à l'autre membre, on la met à jour sans la dupliquer
      const existingRow = weddingId ? budgetDetailsData?.find((row: any) => row.item_id === item.id) : null;
      if (existingRow && (existingRow as any).user_id !== userData.user.id) {
        const { user_id: _ignoredUserId, ...sharedUpdate } = itemData;
        const { data, error } = await supabase
          .from('budgets_detail')
          .update(sharedUpdate)
          .eq('id', (existingRow as any).id)
          .select();
        if (error) throw error;
        return data;
      }

      const { data, error } = await supabase
        .from('budgets_detail')
        .upsert(itemData, {
          onConflict: 'user_id,wedding_id,item_id'
        })
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgetDetails'] });
    },
    onError: (error) => {
      console.error("Error saving budget item:", error);
    }
  });

  // Delete budget item mutation
  const deleteBudgetItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");

      let query: any = supabase
        .from('budgets_detail')
        .delete()
        .eq('item_id', itemId);

      // Mariage partagé : on supprime la ligne du mariage, quel que soit son auteur
      query = weddingId ? query.eq('wedding_id', weddingId) : query.eq('user_id', userData.user.id);

      const { error } = await query;

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgetDetails'] });
    },
    onError: (error) => {
      console.error("Error deleting budget item:", error);
      toast({
        title: t('detailed.toasts.deleteError.title'),
        description: t('detailed.toasts.deleteError.description'),
        variant: "destructive",
      });
    }
  });

  // Function to calculate remaining amount
  const calculateRemaining = (estimated: number, actual: number, deposit: number): number => {
    const baseAmount = Math.max(estimated, actual);
    return baseAmount - deposit;
  };

  // Function to calculate totals from categories
  const calculateTotalsFromCategories = useCallback((updatedCategories: BudgetCategory[]) => {
    let estimatedTotal = 0;
    let actualTotal = 0;
    let depositTotal = 0;
    let remainingTotal = 0;
    
    const categoriesWithTotals = updatedCategories.map(category => {
      let categoryEstimated = 0;
      let categoryActual = 0;
      let categoryDeposit = 0;
      let categoryRemaining = 0;
      
      category.items.forEach(item => {
        categoryEstimated += Number(item.estimated) || 0;
        categoryActual += Number(item.actual) || 0;
        categoryDeposit += Number(item.deposit) || 0;
        categoryRemaining += Number(item.remaining) || 0;
      });
      
      const updatedCategory = {
        ...category,
        totalEstimated: categoryEstimated,
        totalActual: categoryActual,
        totalDeposit: categoryDeposit,
        totalRemaining: categoryRemaining
      };
      
      estimatedTotal += categoryEstimated;
      actualTotal += categoryActual;
      depositTotal += categoryDeposit;
      remainingTotal += categoryRemaining;
      
      return updatedCategory;
    });
    
    setTotalEstimated(estimatedTotal);
    setTotalActual(actualTotal);
    setTotalDeposit(depositTotal);
    setTotalRemaining(remainingTotal);
    
    return categoriesWithTotals;
  }, []);

  // Load data from database when component mounts or data changes
  useEffect(() => {
    if (budgetDetailsData && budgetDetailsData.length > 0) {
      // Group items by category
      const categoriesMap = new Map<string, BudgetItem[]>();
      
      budgetDetailsData.forEach(dbItem => {
        if (!categoriesMap.has(dbItem.category_name)) {
          categoriesMap.set(dbItem.category_name, []);
        }
        
        const loadedSchedule = ((dbItem as any).payment_schedule || {}) as PaymentSchedule;
        if (loadedSchedule.installments?.length) dbItem.deposit = paidFromSchedule(loadedSchedule);
        const remaining = calculateRemaining(
          Number(dbItem.estimated) || 0,
          Number(dbItem.actual) || 0,
          Number(dbItem.deposit) || 0
        );
        
        categoriesMap.get(dbItem.category_name)?.push({
          id: dbItem.item_id,
          name: dbItem.item_name,
          unit_price: Number(dbItem.unit_price) || Number(dbItem.estimated) || 0,
          quantity: Number(dbItem.quantity) || 1,
          estimated: Number(dbItem.estimated) || 0,
          actual: Number(dbItem.actual) || 0,
          deposit: Number(dbItem.deposit) || 0,
          remaining: remaining,
          payment_note: dbItem.payment_note || '',
          payment_schedule: ((dbItem as any).payment_schedule || {}) as PaymentSchedule
        });
      });
      
      // Create categories with loaded data
      const loadedCategories = DEFAULT_CATEGORIES.map(defaultCategory => ({
        ...defaultCategory,
        items: categoriesMap.get(defaultCategory.name) || []
      }));
      
      const updatedCategories = calculateTotalsFromCategories(loadedCategories);
      setCategories(updatedCategories);
      
    } else {
      // Initialize with empty categories
      const updatedCategories = calculateTotalsFromCategories(DEFAULT_CATEGORIES);
      setCategories(updatedCategories);
    }
  }, [budgetDetailsData, calculateTotalsFromCategories]);

  // Updated updateBudgetMutation with proper JSON serialization
  const updateBudgetMutation = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");

      try {
        // Check if record already exists
        let existingQuery: any = supabase
          .from('budgets_dashboard')
          .select('id');

        
// Mariage partagé (mariés invités) : on filtre sur le mariage, pas sur l'auteur
if (weddingId) existingQuery = existingQuery.eq('wedding_id', weddingId);
else existingQuery = existingQuery.eq('user_id', userData.user.id);

        const { data: existingData, error: fetchError } = await existingQuery.maybeSingle();

        if (fetchError && fetchError.code !== 'PGRST116') {
          throw fetchError;
        }

        // Serialize the breakdown data to JSON-compatible format
        const breakdownData = {
          categories: categories.map(category => ({
            name: category.name,
            items: category.items.map(item => ({
              id: item.id,
              name: item.name,
              unit_price: item.unit_price,
              quantity: item.quantity,
              estimated: item.estimated,
              actual: item.actual,
              deposit: item.deposit,
              remaining: item.remaining,
              payment_note: item.payment_note
            })),
            totalEstimated: category.totalEstimated,
            totalActual: category.totalActual,
            totalDeposit: category.totalDeposit,
            totalRemaining: category.totalRemaining
          })),
          totalEstimated,
          totalActual,
          totalDeposit,
          totalRemaining
        };

        const budgetPayload: any = {
          user_id: userData.user.id,
          total_budget: totalEstimated,
          guests_count: budgetData?.guests_count || 100,
          region: budgetData?.region || 'France',
          season: budgetData?.season || 'basse',
          service_level: budgetData?.service_level || 'premium',
          selected_vendors: budgetData?.selected_vendors || [],
          breakdown: breakdownData as any // Cast to any to satisfy Json type
        };

        if (weddingId) budgetPayload.wedding_id = weddingId;

        if (existingData?.id) {
          // Update existing record
          const { data, error } = await supabase
            .from('budgets_dashboard')
            .update({ ...budgetPayload, user_id: undefined })
            .eq('id', existingData.id)
            .select();
          if (error) throw error;
          return data;
        } else {
          // Create new record
          const { data, error } = await supabase
            .from('budgets_dashboard')
            .insert(budgetPayload)
            .select();
          if (error) throw error;
          return data;
        }
      } catch (error) {
        console.error("Detailed error:", error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgetDashboard'] });
      toast({
        title: t('detailed.toasts.saved.title'),
        description: t('detailed.toasts.saved.description'),
      });
    },
    onError: (error: any) => {
      console.error("Error saving budget:", error);
      toast({
        title: t('detailed.toasts.autosave.title'),
        description: t('detailed.toasts.autosave.description'),
        variant: "default",
      });
    }
  });

  // Export budget to PDF (Premium only)
  // Cautions (chèques non débités) : affichées à part, jamais comptées dans le budget
  const totalSecurityDeposit = categories.reduce((sum, category) => sum + category.items.reduce((itemSum, item) => itemSum + (Number(item.payment_schedule?.security_deposit) || 0), 0), 0);

  const handleExportPDF = async (pdfMode: 'actual' | 'estimated' = 'actual') => {
    if (!isPremium) {
      executeAction(() => {});
      return;
    }

    if (!categories.length) {
      toast({
        title: t('detailed.toasts.noData.title'),
        description: t('detailed.toasts.noData.description'),
        variant: "destructive"
      });
      return;
    }

    setIsExporting(true);

    try {
      toast({
        title: t('detailed.toasts.pdfStart.title'),
        description: t('detailed.toasts.pdfStart.description'),
      });

      const success = await exportBudgetToPDF({
        categories,
        totalEstimated,
        totalActual,
        totalDeposit,
        totalRemaining,
        mode: pdfMode,
        totalSecurityDeposit
      });

      if (success) {
        toast({
          title: t('detailed.toasts.pdfSuccess.title'),
          description: t('detailed.toasts.pdfSuccess.description'),
        });
      } else {
        toast({
          title: t('detailed.toasts.pdfError.title'),
          description: t('detailed.toasts.pdfError.description'),
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Erreur lors de l'export PDF:", error);
      toast({
        title: t('detailed.toasts.pdfError.title'),
        description: t('detailed.toasts.pdfError.description'),
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Export budget to CSV (Premium only)
  const handleExportCSV = () => {
    if (!isPremium) {
      executeAction(() => {});
      return;
    }

    if (!categories.length) {
      toast({
        title: t('detailed.toasts.noData.title'),
        description: t('detailed.toasts.noData.description'),
        variant: "destructive"
      });
      return;
    }

    try {
      // Créer les en-têtes CSV
      const headers = ['Catégorie', 'Article', 'Prix unitaire (€)', 'Nb pers.', 'Estimé (€)', 'Réel (€)', 'Acompte (€)', 'Restant (€)', 'Note de paiement'];
      
      // Créer les lignes de données
      const rows = categories.flatMap(category => 
        category.items.map(item => [
          category.name,
          item.name || 'Article sans nom',
          (item.unit_price || 0).toString(),
          (item.quantity || 1).toString(),
          item.estimated.toString(),
          item.actual.toString(),
          item.deposit.toString(),
          item.remaining.toString(),
          item.payment_note || ''
        ])
      );

      // Ajouter une ligne de total
      rows.push([
        'TOTAL',
        '',
        '',
        '',
        totalEstimated.toString(),
        totalActual.toString(),
        totalDeposit.toString(),
        totalRemaining.toString(),
        ''
      ]);

      // Convertir en CSV
      const csvContent = [headers, ...rows]
        .map(row => row.map(field => `"${field.toString().replace(/"/g, '""')}"`).join(','))
        .join('\n');

      // Créer et télécharger le fichier
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `budget-detaille-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: t('detailed.toasts.csvSuccess.title'),
        description: t('detailed.toasts.csvSuccess.description'),
      });
    } catch (error) {
      console.error("Erreur lors de l'export CSV:", error);
      toast({
        title: t('detailed.toasts.csvError.title'),
        description: t('detailed.toasts.csvError.description'),
        variant: "destructive"
      });
    }
  };

  // Add a new item to a category (limited to 3 for free users)
  const handleAddItem = (categoryIndex: number) => {
    const category = categories[categoryIndex];
    if (!category) return;
    
    // Vérifier la limite de 3 items pour les utilisateurs non-premium
    if (!isPremium && category.items.length >= 3) {
      executeAction(() => {}); // Affiche le modal premium
      return;
    }

    const newCategories = [...categories];
    const newItem: BudgetItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      unit_price: 0,
      quantity: 1,
      estimated: 0,
      actual: 0,
      deposit: 0,
      remaining: 0,
      payment_note: ''
    };
    
    category.items.push(newItem);
    const updatedCategories = calculateTotalsFromCategories(newCategories);
    setCategories(updatedCategories);
  };

  // Remove an item from a category
  const handleRemoveItem = async (categoryIndex: number, itemIndex: number) => {
    const newCategories = [...categories];
    const category = newCategories[categoryIndex];
    const itemToRemove = category?.items[itemIndex];
    if (!category || !itemToRemove) return;
    
    // Delete from database if item has data
    if (itemToRemove.name || itemToRemove.estimated || itemToRemove.actual || itemToRemove.deposit) {
      await deleteBudgetItemMutation.mutateAsync(itemToRemove.id);
    }
    
    category.items.splice(itemIndex, 1);
    const updatedCategories = calculateTotalsFromCategories(newCategories);
    setCategories(updatedCategories);
  };

  // Debounced save function
  const debouncedSave = useCallback((item: BudgetItem, categoryName: string) => {
    const timeoutKey = item.id;
    
    // Clear existing timeout
    if (saveTimeouts[timeoutKey]) {
      clearTimeout(saveTimeouts[timeoutKey]);
    }
    
    // Set new timeout
    const newTimeout = setTimeout(() => {
      if (item.name.trim() || item.estimated || item.actual || item.deposit) {
        saveBudgetItemMutation.mutate({ item, categoryName });
      }
      
      setSaveTimeouts(prev => {
        const updated = { ...prev };
        delete updated[timeoutKey];
        return updated;
      });
    }, 1000); // Save after 1 second of inactivity
    
    setSaveTimeouts(prev => ({
      ...prev,
      [timeoutKey]: newTimeout
    }));
  }, [saveBudgetItemMutation, saveTimeouts]);

  // Update an item property with automatic saving
  const handleItemChange = useCallback((categoryIndex: number, itemIndex: number, field: keyof BudgetItem, value: string | number) => {
    const newCategories = [...categories];
    const category = newCategories[categoryIndex];
    const item = category?.items[itemIndex];
    if (!category || !item) return;
    const categoryName = category.name;
    
    // Update field value
    if (field === 'name' || field === 'payment_note') {
      item[field] = value as string;
    } else {
      const numValue = typeof value === 'string' ? parseFloat(value) || 0 : value;
      (item[field] as number) = numValue;

      // Prix unitaire × nombre de personnes = budget estimé
      if (field === 'unit_price' || field === 'quantity') {
        item.quantity = Math.max(Number(item.quantity) || 1, 1);
        item.estimated = Math.round((Number(item.unit_price) || 0) * item.quantity);
      }

      // Saisie en dur du budget estimé : on réajuste le prix unitaire
      if (field === 'estimated') {
        item.unit_price = item.estimated / Math.max(Number(item.quantity) || 1, 1);
      }

      // Auto-calculate remaining amount
      if (field === 'estimated' || field === 'actual' || field === 'deposit' || field === 'unit_price' || field === 'quantity') {
        item.remaining = calculateRemaining(item.estimated, item.actual, item.deposit);
      }
    }
    
    const updatedCategories = calculateTotalsFromCategories(newCategories);
    setCategories(updatedCategories);
    
    // Debounced save to database
    debouncedSave(item, categoryName);
  }, [categories, calculateTotalsFromCategories, debouncedSave]);

  // Échéancier : acomptes payés → colonne acompte, reste à payer recalculé, sauvegarde immédiate
  const handleScheduleSave = (categoryIndex: number, itemIndex: number, schedule: PaymentSchedule) => {
    const newCategories = [...categories];
    const category = newCategories[categoryIndex];
    const existing = category?.items[itemIndex];
    if (!category || !existing) return;
    const item = { ...existing, payment_schedule: schedule };
    if (schedule.installments?.length) item.deposit = paidFromSchedule(schedule);
    item.remaining = calculateRemaining(item.estimated, item.actual, item.deposit);
    newCategories[categoryIndex] = { ...category, items: category.items.map((entry, i) => (i === itemIndex ? item : entry)) };
    setCategories(calculateTotalsFromCategories(newCategories));
    saveBudgetItemMutation.mutate({ item, categoryName: category.name });
  };

  // Save budget to database
  const handleSaveBudget = () => {
    updateBudgetMutation.mutate();
  };

  // Import items from the personal price catalog
  const handleImportFromCatalog = (selections: CatalogImportSelection[]) => {
    console.log('🚀 handleImportFromCatalog started:', { count: selections.length });
    let importedCount = 0;

    // Construit les nouvelles lignes sans dépendre de l'état capturé dans la closure
    const additions: { categoryName: string; item: BudgetItem }[] = [];
    selections.forEach(({ item, quantity, amount }) => {
      const budgetCategoryName = CATALOG_TO_BUDGET_CATEGORY[item.category] || 'Divers';
      const newItem: BudgetItem = {
        id: `catalog_${item.id}_${Date.now()}_${importedCount}`,
        name: item.name,
        unit_price: item.base_price,
        quantity,
        estimated: amount,
        actual: 0,
        deposit: 0,
        remaining: amount,
        payment_note: t('catalog.import.note')
      };
      additions.push({ categoryName: budgetCategoryName, item: newItem });
      importedCount++;
    });

    if (additions.length === 0) {
      console.log('✅ handleImportFromCatalog completed:', { importedCount: 0 });
      return;
    }

    setCategories(prevCategories => {
      // Copie profonde des tableaux d'items pour ne jamais muter DEFAULT_CATEGORIES
      const newCategories = prevCategories.map(category => ({
        ...category,
        items: [...category.items]
      }));

      additions.forEach(({ categoryName, item }) => {
        const categoryIndex = newCategories.findIndex(category => category.name === categoryName);
        if (categoryIndex === -1) return;
        newCategories[categoryIndex]?.items.push(item);
      });

      return calculateTotalsFromCategories(newCategories);
    });

    additions.forEach(({ categoryName, item }) => {
      saveBudgetItemMutation.mutate({ item, categoryName });
    });

    toast({
      title: t('catalog.import.successTitle'),
      description: t('catalog.import.successDescription', { count: importedCount })
    });
    console.log('✅ handleImportFromCatalog completed:', { importedCount });
  };

  // Consomme la sélection faite depuis l'onglet Catalogue
  useEffect(() => {
    if (pendingCatalogSelections.length === 0 || isLoadingDetails) return;
    handleImportFromCatalog(pendingCatalogSelections);
    onPendingCatalogConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCatalogSelections, isLoadingDetails]);


  // Import items from cart into the detailed budget
  const handleImportFromCart = () => {
    if (cartItems.length === 0) {
      toast({
        title: t('detailed.toasts.cartEmpty.title'),
        description: t('detailed.toasts.cartEmpty.description'),
        variant: "destructive"
      });
      return;
    }

    const newCategories = [...categories];
    let importedCount = 0;

    cartItems.forEach(cartItem => {
      const budgetCategoryName = mapCartCategoryToBudget(cartItem.category);
      const categoryIndex = newCategories.findIndex(c => c.name === budgetCategoryName);
      
      if (categoryIndex === -1) return;

      // Check if vendor already exists in the category
      const existingItem = newCategories[categoryIndex]?.items.find(
        item => item.name.toLowerCase() === cartItem.vendorName.toLowerCase()
      );

      if (!existingItem) {
        const itemPrice = cartItem.category === 'Traiteur' && cartItem.guestCount && cartItem.price
          ? cartItem.price * cartItem.guestCount
          : cartItem.price || 0;

        const newItem: BudgetItem = {
          id: `cart_${cartItem.vendorId}_${Date.now()}`,
          name: cartItem.vendorName,
          unit_price: itemPrice,
          quantity: 1,
          estimated: itemPrice,
          actual: 0,
          deposit: 0,
          remaining: itemPrice,
          payment_note: t('detailed.cartImportNote', { category: cartItem.category })
        };

        newCategories[categoryIndex]?.items.push(newItem);
        importedCount++;
      }
    });

    if (importedCount > 0) {
      const updatedCategories = calculateTotalsFromCategories(newCategories);
      setCategories(updatedCategories);
      
      toast({
        title: t('detailed.toasts.importSuccess.title'),
        description: t('detailed.toasts.importSuccess.description', { count: importedCount })
      });
    } else {
      toast({
        title: t('detailed.toasts.importNone.title'),
        description: t('detailed.toasts.importNone.description')
      });
    }
  };

  if (isLoadingDetails) {
    return (
      <div className="text-center py-12">
        <p>{t('detailed.loading')}</p>
      </div>
    );
  }

  const dayEnvelopes = categories.flatMap((category) =>
    category.items
      .map((item) => ({ id: item.id, name: item.name || '-', category: t(`detailed.categoryNames.${category.name}`, { defaultValue: category.name }), remaining: Math.min(Number(item.payment_schedule?.cash_day) || 0, Math.max(item.remaining, 0)) }))
      .filter((item) => item.remaining > 0)
  );

  // Enveloppes → PDF dans les documents du Jour J (même logique que les autres modules)
  async function handlePublishEnvelopes() {
    if (!jourJCoordination?.id) return;
    setIsPublishingEnvelopes(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non connecté');
      const { default: jsPDF } = await import('jspdf');
      const pdf = new jsPDF();
      const title = isEnglishBudget ? 'Wedding-day envelopes' : 'Enveloppes Jour J';
      pdf.setFillColor(99, 116, 90); pdf.rect(0, 0, 210, 30, 'F');
      pdf.setTextColor(255, 255, 255); pdf.setFont('times', 'bold'); pdf.setFontSize(20); pdf.text('MARIABLE', 15, 15);
      pdf.setFont('times', 'normal'); pdf.setFontSize(12); pdf.text(title, 15, 24);
      pdf.setTextColor(30, 30, 30);
      let y = 44;
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10);
      pdf.text(isEnglishBudget ? 'Vendor' : 'Prestataire', 15, y); pdf.text(isEnglishBudget ? 'Amount' : 'Montant', 130, y); pdf.text(isEnglishBudget ? 'Signature' : 'Émargement', 160, y);
      pdf.setFont('helvetica', 'normal');
      dayEnvelopes.forEach((envelope) => {
        y += 10;
        if (y > 275) { pdf.addPage(); y = 20; }
        pdf.text(`${envelope.name} · ${envelope.category}`.slice(0, 60), 15, y);
        pdf.text(`${envelope.remaining.toFixed(2)} €`, 130, y);
        pdf.line(160, y + 1, 195, y + 1);
      });
      y += 12;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Total', 15, y);
      pdf.text(`${dayEnvelopes.reduce((sum, envelope) => sum + envelope.remaining, 0).toFixed(2)} €`, 130, y);
      const blob = pdf.output('blob');
      const filePath = `${user.id}/coordination-${jourJCoordination.id}/fiche-budget-${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage.from('coordination-files').upload(filePath, blob, { contentType: 'application/pdf' });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('coordination-files').getPublicUrl(filePath);
      const db = supabase as any;
      await db.from('coordination_documents').delete().eq('coordination_id', jourJCoordination.id).eq('category', 'organisation-budget');
      const { error: insertError } = await db.from('coordination_documents').insert({
        coordination_id: jourJCoordination.id, title, category: 'organisation-budget',
        description: isEnglishBudget ? 'Generated from the budget' : 'Générée depuis le budget',
        file_url: publicUrl, file_path: filePath, file_type: 'pdf', mime_type: 'application/pdf', file_size: blob.size,
      });
      if (insertError) throw insertError;
      toast({ title: isEnglishBudget ? 'PDF added to wedding-day documents' : 'PDF ajouté aux documents du Jour J' });
    } catch (error) {
      console.error('❌ handlePublishEnvelopes failed:', error);
      toast({ title: isEnglishBudget ? 'Could not send the PDF' : 'Impossible de transmettre le PDF', variant: 'destructive' });
    } finally {
      setIsPublishingEnvelopes(false);
    }
  }

  return (
    <>
      <PremiumModal
        isOpen={showPremiumModal}
        onClose={closePremiumModal}
        feature={feature}
        {...(description !== undefined ? { description } : {})}
      />
      {scheduleTarget && categories[scheduleTarget.categoryIndex]?.items[scheduleTarget.itemIndex] && (() => {
        const target = categories[scheduleTarget.categoryIndex]?.items[scheduleTarget.itemIndex];
        if (!target) return null;
        return (
          <PaymentScheduleDialog
            open
            onOpenChange={(open) => !open && setScheduleTarget(null)}
            itemName={target.name}
            total={Math.max(Number(target.estimated) || 0, Number(target.actual) || 0)}
            schedule={target.payment_schedule || {}}
            isEnglish={isEnglishBudget}
            disabled={!isPremium}
            onSave={(schedule) => handleScheduleSave(scheduleTarget.categoryIndex, scheduleTarget.itemIndex, schedule)}
          />
        );
      })()}
      <ImportFromCatalogDialog
        open={isCatalogImportOpen}
        onOpenChange={setIsCatalogImportOpen}
        guestsCount={Number(budgetData?.guests_count) || 100}
        onImport={handleImportFromCatalog}
      />
      <Card className="border shadow-xs max-w-full overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-white sticky top-0 z-10 border-b p-3 sm:p-6">
        <CardTitle className="text-lg sm:text-xl font-serif">{t('detailed.title')}</CardTitle>
        <div className="flex gap-1 sm:gap-2 flex-wrap w-full sm:w-auto">
          {isPremium && (
            <Button onClick={() => setIsExcelImportOpen(true)} variant="outline" size="sm" className="text-wedding-olive border-wedding-olive hover:bg-wedding-olive/10 text-xs sm:text-sm">
              <Upload className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Importer Excel</span>
            </Button>
          )}
          <ExcelImportDialog
            open={isExcelImportOpen}
            onOpenChange={setIsExcelImportOpen}
            config={budgetImport}
            existingKeys={new Set(categories.flatMap((c) => c.items.map((item) => budgetImport.duplicateKey({ category: c.name, item_name: item.name }))))}
            onImport={handleExcelBudgetImport}
          />
          <Button
            onClick={() => setIsCatalogImportOpen(true)}
            variant="outline"
            size="sm"
            className="text-wedding-olive border-wedding-olive hover:bg-wedding-olive/10 text-xs sm:text-sm"
          >
            <Package className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">{t('catalog.import.button')}</span>
          </Button>
          <Button 
            onClick={handleImportFromCart}
            variant="outline"
            size="sm"
            className="text-wedding-olive border-wedding-olive hover:bg-wedding-olive/10 text-xs sm:text-sm"
            disabled={cartItems.length === 0}
          >
            <ShoppingCart className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">{t('detailed.import', { count: cartItems.length })}</span>
            <span className="sm:hidden ml-1">({cartItems.length})</span>
          </Button>
          <Button 
            onClick={handleSaveBudget} 
            size="sm"
            className="bg-wedding-olive hover:bg-wedding-olive/90 text-xs sm:text-sm"
            disabled={updateBudgetMutation.isPending || !isPremium}
          >
            {updateBudgetMutation.isPending ? (
              <span className="flex items-center">
                <span className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin rounded-full border-2 border-b-transparent"></span>
                <span className="hidden sm:inline">{t('detailed.saving')}</span>
              </span>
            ) : (
              <span className="flex items-center">
                <Save className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('detailed.save')}</span>
              </span>
            )}
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
          <Button 
                        variant="outline"
            size="sm"
            className="bg-wedding-olive/10 hover:bg-wedding-olive/20 text-wedding-olive text-xs sm:text-sm"
            disabled={isExporting}
          >
            {isExporting ? (
              <span className="flex items-center">
                <span className="mr-1 h-3 w-3 animate-spin rounded-full border-2 border-b-transparent"></span>
              </span>
            ) : (
              <span className="flex items-center">
                {!isPremium && <Lock className="h-4 w-4 mr-1" />}
                <Download className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('detailed.pdf')}</span>
              </span>
            )}
          </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-none">
              <DropdownMenuItem onClick={() => handleExportPDF('actual')}>{isEnglishBudget ? 'Actual budget (committed costs)' : 'Budget réel (dépenses engagées)'}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportPDF('estimated')}>{isEnglishBudget ? 'Estimated budget' : 'Budget prévisionnel (estimations)'}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            onClick={handleExportCSV}
            variant="outline"
            size="sm"
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs sm:text-sm"
          >
            <span className="flex items-center">
              {!isPremium && <Lock className="h-4 w-4 mr-1" />}
              <Download className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">{t('detailed.csv')}</span>
            </span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 max-w-full overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-y">
                <th className="px-4 py-3 text-left font-medium">{t('detailed.columns.category')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('detailed.columns.unitPrice')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('detailed.columns.quantity')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('detailed.columns.estimated')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('detailed.columns.actual')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('detailed.columns.deposit')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('detailed.columns.remaining')}</th>
                <th className="px-4 py-3 text-center font-medium">{t('detailed.columns.comment')}</th>
                <th className="px-4 py-3 text-center font-medium">{t('detailed.columns.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category, categoryIndex) => (
                <React.Fragment key={`category-${categoryIndex}`}>
                  {/* Category row */}
                  <tr className="bg-wedding-cream/20 border-t">
                    <td className="px-4 py-2 font-medium text-base">{t(`detailed.categoryNames.${category.name}`, { defaultValue: category.name })}</td>
                    <td className="px-4 py-2"></td>
                    <td className="px-4 py-2"></td>
                    <td className="px-4 py-2 text-right font-medium">
                      {category.totalEstimated.toFixed(2)}
                    </td>
                    <td className="px-4 py-2 text-right font-medium">
                      {category.totalActual.toFixed(2)}
                    </td>
                    <td className="px-4 py-2 text-right font-medium">
                      {category.totalDeposit.toFixed(2)}
                    </td>
                    <td className="px-4 py-2 text-right font-medium">
                      {category.totalRemaining.toFixed(2)}
                    </td>
                    <td className="px-4 py-2 text-center"></td>
                    <td className="px-4 py-2 text-center">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleAddItem(categoryIndex)}
                        className="h-8 text-wedding-olive hover:text-wedding-olive/70"
                      >
                        {!isPremium && category.items.length >= 3 && <Lock className="h-3 w-3 mr-1" />}
                        <Plus className="h-4 w-4 mr-1" />
                        <span>{t('detailed.add')}</span>
                      </Button>
                      {!isPremium && category.items.length >= 3 && (
                        <p className="text-xs text-muted-foreground mt-1">{t('detailed.limitReached')}</p>
                      )}
                    </td>
                  </tr>
                  
                  {/* Items rows */}
                  {category.items.map((item, itemIndex) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 border-t border-gray-100">
                      <td className="px-4 py-2">
                        <Input
                          type="text"
                          value={item.name || ''}
                          onChange={(e) => handleItemChange(categoryIndex, itemIndex, 'name', e.target.value)}
                          className="h-8 border-gray-200"
                          placeholder={t('detailed.placeholders.itemName')}
                          disabled={!isPremium}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="number"
                          value={item.unit_price || ''}
                          onChange={(e) => handleItemChange(categoryIndex, itemIndex, 'unit_price', e.target.value)}
                          className="h-8 text-right border-gray-200 min-w-[90px]"
                          placeholder="0.00"
                          step="0.01"
                          disabled={!isPremium}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity || 1}
                          onChange={(e) => handleItemChange(categoryIndex, itemIndex, 'quantity', e.target.value)}
                          className="h-8 text-right border-gray-200 w-20"
                          disabled={!isPremium}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="number"
                          value={item.estimated || ''}
                          onChange={(e) => handleItemChange(categoryIndex, itemIndex, 'estimated', e.target.value)}
                          className="h-8 text-right border-gray-200"
                          placeholder="0.00"
                          step="0.01"
                          disabled={!isPremium}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="number"
                          value={item.actual || ''}
                          onChange={(e) => handleItemChange(categoryIndex, itemIndex, 'actual', e.target.value)}
                          className="h-8 text-right border-gray-200"
                          placeholder="0.00"
                          step="0.01"
                          disabled={!isPremium}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-1 min-w-[150px]">
                          <Input
                            type="number"
                            value={item.deposit || ''}
                            onChange={(e) => handleItemChange(categoryIndex, itemIndex, 'deposit', e.target.value)}
                            className="h-8 text-right border-gray-200"
                            placeholder="0.00"
                            step="0.01"
                            disabled={!isPremium || !!item.payment_schedule?.installments?.length}
                            aria-label={t('detailed.columns.deposit')}
                          />
                          <Button type="button" variant="outline" size="icon" className="h-8 w-8 shrink-0 rounded-none border-wedding-olive/40 text-wedding-olive"
                            onClick={() => setScheduleTarget({ categoryIndex, itemIndex })}
                            aria-label={isEnglishBudget ? 'Deposits & reminders' : 'Acomptes & rappels'}
                            title={isEnglishBudget ? 'Deposits & reminders' : 'Acomptes & rappels'}>
                            <CalendarClock className="h-4 w-4" />
                          </Button>
                        </div>
                        {(item.payment_schedule?.installments?.length || 0) > 0 && (
                          <p className="text-[11px] text-muted-foreground mt-1 text-right">
                            {item.payment_schedule!.installments!.filter((i) => i.paid).length}/{item.payment_schedule!.installments!.length} {isEnglishBudget ? 'paid' : 'payés'}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {item.remaining.toFixed(2)}
                        {item.remaining > 0 && (
                          <p className="text-[11px] text-muted-foreground whitespace-nowrap">
                            {isEnglishBudget ? 'Cash' : 'Cash'} {Math.min(Number(item.payment_schedule?.cash_day) || 0, item.remaining).toFixed(0)} · {isEnglishBudget ? 'Transfer' : 'Virement'} {(item.remaining - Math.min(Number(item.payment_schedule?.cash_day) || 0, item.remaining)).toFixed(0)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="text"
                          value={item.payment_note || ''}
                          onChange={(e) => handleItemChange(categoryIndex, itemIndex, 'payment_note', e.target.value)}
                          className="h-8 border-gray-200"
                          placeholder={t('detailed.placeholders.comment')}
                          disabled={!isPremium}
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(categoryIndex, itemIndex)}
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                          disabled={!isPremium}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
              
              {/* Totals row */}
              <tr className="border-t-2 border-t-wedding-olive/50 font-semibold">
                <td className="px-4 py-3">TOTAL</td>
                <td className="px-4 py-3"></td>
                <td className="px-4 py-3"></td>
                <td className="px-4 py-3 text-right">{totalEstimated.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{totalActual.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{totalDeposit.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{totalRemaining.toFixed(2)}</td>
                <td className="px-4 py-3"></td>
                <td className="px-4 py-3"></td>
              </tr>
              {totalSecurityDeposit > 0 && (
                <tr className="border-t text-sm">
                  <td className="px-4 py-3 font-medium" colSpan={5}>{isEnglishBudget ? 'Security deposits committed (not cashed, outside budget)' : 'Total des cautions engagées (non débitées, hors budget)'}</td>
                  <td className="px-4 py-3 text-right font-semibold">{totalSecurityDeposit.toFixed(2)}</td>
                  <td className="px-4 py-3" colSpan={3}></td>
                </tr>
              )}
              {/* Wedding planner (fixe ou commission) */}
              <tr className="border-t bg-wedding-cream/20">
                <td className="px-4 py-3 font-medium">Wedding planner</td>
                <td className="px-4 py-3" colSpan={2}>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={isEnglishBudget ? 'Fee type' : 'Type d\'honoraires'}
                      value={plannerFee.mode}
                      onChange={(e) => updatePlannerFee({ ...plannerFee, mode: e.target.value as 'percent' | 'fixed' })}
                      className="h-8 border border-gray-200 bg-background px-2 text-sm"
                    >
                      <option value="percent">% {isEnglishBudget ? 'commission' : 'commission'}</option>
                      <option value="fixed">{isEnglishBudget ? 'Fixed €' : 'Forfait €'}</option>
                    </select>
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={plannerFee.value || ''}
                      onChange={(e) => updatePlannerFee({ ...plannerFee, value: Number(e.target.value) || 0 })}
                      className="h-8 w-24 text-right border-gray-200"
                      placeholder="0"
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-right">{computePlannerFee(totalEstimated).toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{computePlannerFee(totalActual).toFixed(2)}</td>
                <td className="px-4 py-3" colSpan={4}></td>
              </tr>
              <tr className="border-t-2 border-t-wedding-olive font-bold">
                <td className="px-4 py-3">{isEnglishBudget ? 'GRAND TOTAL (incl. planner)' : 'TOTAL GÉNÉRAL (avec wedding planner)'}</td>
                <td className="px-4 py-3" colSpan={2}></td>
                <td className="px-4 py-3 text-right">{(totalEstimated + computePlannerFee(totalEstimated)).toFixed(2)}</td>
                <td className="px-4 py-3 text-right">{(totalActual + computePlannerFee(totalActual)).toFixed(2)}</td>
                <td className="px-4 py-3" colSpan={4}></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Enveloppes Jour J : reste à payer par prestataire */}
        <div className="p-4 sm:p-6 border-t">
          <h3 className="font-serif text-xl mb-1">{isEnglishBudget ? 'Wedding-day envelopes' : 'Enveloppes Jour J'}</h3>
          <p className="text-sm text-muted-foreground mb-3">
            {isEnglishBudget ? 'Cash amounts to hand over on the day, per vendor (set in each line’s payment schedule). Shared with the planner.' : 'Montants à remettre en cash le jour J, par prestataire (à ventiler dans l’échéancier de chaque ligne). Partagé avec le wedding planner.'}
          </p>
          {dayEnvelopes.length === 0 ? (
            <p className="text-sm text-muted-foreground">{isEnglishBudget ? 'No cash payment planned on the day.' : 'Aucun paiement cash prévu le jour J.'}</p>
          ) : (
            <ul className="divide-y border">
              {dayEnvelopes.map((envelope) => (
                <li key={envelope.id} className="flex justify-between gap-3 px-3 py-2 text-sm">
                  <span>{envelope.name} <span className="text-muted-foreground">· {envelope.category}</span></span>
                  <span className="font-medium">{envelope.remaining.toFixed(2)} €</span>
                </li>
              ))}
              <li className="flex justify-between px-3 py-2 text-sm font-bold bg-wedding-cream/20">
                <span>Total</span>
                <span>{dayEnvelopes.reduce((sum, envelope) => sum + envelope.remaining, 0).toFixed(2)} €</span>
              </li>
            </ul>
          )}
          {dayEnvelopes.length > 0 && (
            <Button
              className="mt-3 min-h-[44px] rounded-none bg-wedding-olive hover:bg-wedding-olive/90 text-white"
              onClick={handlePublishEnvelopes}
              disabled={isPublishingEnvelopes || !jourJCoordination?.id}
            >
              <Download className="h-4 w-4 mr-2" />
              {isEnglishBudget ? 'Approve and send to wedding day (PDF)' : 'Valider et transmettre au Jour J (PDF)'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
    </>
  );
};

export default DetailedBudget;
