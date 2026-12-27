
import React, { useState, useEffect } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  Users, 
  FileText, 
  Calendar, 
  BarChart3,
  Shield,
  User2,
  Crown
} from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import ScraperManager from '@/components/admin/ScraperManager';
import { PhotoMigrationManager } from '@/components/admin/PhotoMigrationManager';
import PhotoCompressionManager from '@/components/admin/PhotoCompressionManager';
import UsageStats from './UsageStats';

const AdminDashboard = () => {
  const { isAuthenticated, isLoading, login, logout } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState({
    totalReservations: 0,
    totalPrestataires: 0,
    totalBlogPosts: 0,
    recentReservations: 0,
    totalUsers: 0,
    featuredPrestataires: 0,
    premiumUsers: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      loadStats();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const success = await login(email, password);
      if (success) {
        toast({
          title: "Connexion réussie",
          description: "Bienvenue dans le dashboard admin"
        });
        loadStats();
      } else {
        toast({
          title: "Accès refusé",
          description: "Identifiants invalides ou compte non administrateur",
          variant: "destructive"
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const loadStats = async () => {
    try {
      const [reservations, prestataires, blogPosts, featuredPrestataires] = await Promise.all([
        supabase.from('jour_m_reservations').select('*', { count: 'exact' }),
        supabase.from('prestataires_rows').select('*', { count: 'exact' }),
        supabase.from('blog_posts').select('*', { count: 'exact' }),
        supabase.from('prestataires_rows').select('*', { count: 'exact' }).eq('featured', true)
      ]);

      // Recent reservations (last 7 days)
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const recentRes = await supabase
        .from('jour_m_reservations')
        .select('*', { count: 'exact' })
        .gte('created_at', weekAgo.toISOString());

      // Get total users count and premium stats via Edge Functions
      let totalUsers = 0;
      let premiumUsers = 0;
      try {
        const { data } = await supabase.functions.invoke('get-users');
        if (data && data.success && data.users) {
          totalUsers = data.users.length;
        }
      } catch (error) {
        console.error('Erreur lors du chargement du nombre d\'utilisateurs:', error);
      }

      try {
        const { data: usageData } = await supabase.functions.invoke('get-usage-stats');
        if (usageData?.success && usageData?.stats) {
          premiumUsers = usageData.stats.premiumUsers || 0;
        }
      } catch (error) {
        console.error('Erreur lors du chargement des stats premium:', error);
      }

      setStats({
        totalReservations: reservations.count || 0,
        totalPrestataires: prestataires.count || 0,
        totalBlogPosts: blogPosts.count || 0,
        recentReservations: recentRes.count || 0,
        totalUsers,
        featuredPrestataires: featuredPrestataires.count || 0,
        premiumUsers
      });
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  const handleLogout = () => {
    logout();
    setPassword('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600">Chargement…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 mx-auto text-wedding-olive mb-4" />
            <CardTitle className="text-2xl font-serif">Administration</CardTitle>
            <p className="text-gray-600">Connexion administrateur</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@mariable.fr"
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full bg-wedding-olive hover:bg-wedding-olive/80">
                {submitting ? 'Connexion…' : 'Se connecter'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-serif text-wedding-black">Dashboard Admin</h1>
            <p className="text-gray-600 mt-2">Tableau de bord administrateur</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            Déconnexion
          </Button>
        </div>

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="stats">Stats d'Utilisation</TabsTrigger>
            <TabsTrigger value="blog">Blog</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6 mt-6">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Utilisateurs inscrits</p>
                  <p className="text-2xl font-bold text-wedding-olive">{stats.totalUsers}</p>
                </div>
                <User2 className="h-8 w-8 text-wedding-olive" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Utilisateurs Premium</p>
                  <p className="text-2xl font-bold text-green-600">{stats.premiumUsers || 0}</p>
                </div>
                <Crown className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Prestataires</p>
                  <p className="text-2xl font-bold text-wedding-olive">{stats.totalPrestataires}</p>
                  <p className="text-xs text-gray-500">dont {stats.featuredPrestataires} mis en avant</p>
                </div>
                <Users className="h-8 w-8 text-wedding-olive" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Réservations Jour-M</p>
                  <p className="text-2xl font-bold text-wedding-olive">{stats.totalReservations}</p>
                  <p className="text-xs text-gray-500">{stats.recentReservations} nouvelles (7j)</p>
                </div>
                <Calendar className="h-8 w-8 text-wedding-olive" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scraper Manager */}
        <ScraperManager />

        {/* Photo Migration Manager */}
        <PhotoMigrationManager />

        {/* Photo Compression Manager */}
        <PhotoCompressionManager />

        {/* Admin Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card 
            className="hover:shadow-lg transition-shadow cursor-pointer" 
            onClick={() => navigate('/admin/reservations-jour-m')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Calendar className="h-6 w-6 text-wedding-olive" />
                Réservations Jour-M
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Gérer les demandes de coordination de mariage</p>
              <Button className="mt-4 w-full bg-wedding-olive hover:bg-wedding-olive/80">
                Accéder
              </Button>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-lg transition-shadow cursor-pointer" 
            onClick={() => navigate('/admin/prestataires')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Users className="h-6 w-6 text-wedding-olive" />
                CRM Prestataires
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Gérer la base de données des prestataires</p>
              <Button className="mt-4 w-full bg-wedding-olive hover:bg-wedding-olive/80">
                Accéder
              </Button>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-lg transition-shadow cursor-pointer" 
            onClick={() => navigate('/admin/professional-registrations')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Users className="h-6 w-6 text-wedding-olive" />
                Inscriptions Professionnels
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Gérer les demandes d'inscription des professionnels</p>
              <Button className="mt-4 w-full bg-wedding-olive hover:bg-wedding-olive/80">
                Accéder
              </Button>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-lg transition-shadow cursor-pointer" 
            onClick={() => navigate('/admin/blog')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-wedding-olive" />
                Blog
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Gérer les articles du blog</p>
              <Button className="mt-4 w-full bg-wedding-olive hover:bg-wedding-olive/80">
                Accéder
              </Button>
            </CardContent>
          </Card>


          <Card 
            className="hover:shadow-lg transition-shadow cursor-pointer" 
            onClick={() => navigate('/admin/custom-pages')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-wedding-olive" />
                Pages Personnalisées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Créer des pages avec iframe personnalisé</p>
              <Button className="mt-4 w-full bg-wedding-olive hover:bg-wedding-olive/80">
                Accéder
              </Button>
            </CardContent>
          </Card>
          <Card 
            className="hover:shadow-lg transition-shadow cursor-pointer" 
            onClick={() => navigate('/admin/demo-registrations')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Calendar className="h-6 w-6 text-wedding-olive" />
                Inscrits démo live
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Liste et export CSV des inscrits à la démo Pro</p>
              <Button className="mt-4 w-full bg-wedding-olive hover:bg-wedding-olive/80">
                Accéder
              </Button>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin/demo-registrations?source=playbook')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Calendar className="h-6 w-6 text-wedding-olive" />
                Téléchargements Playbook IA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Liste et export CSV des pros ayant demandé le livre blanc</p>
              <Button className="mt-4 w-full bg-wedding-olive hover:bg-wedding-olive/80">Accéder</Button>
            </CardContent>
          </Card>
        </div>
          </TabsContent>

          <TabsContent value="stats" className="mt-6">
            <UsageStats />
          </TabsContent>

          <TabsContent value="blog" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gestion du Blog</CardTitle>
              </CardHeader>
              <CardContent>
                <Button onClick={() => navigate('/admin/blog')}>
                  Gérer les articles
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
