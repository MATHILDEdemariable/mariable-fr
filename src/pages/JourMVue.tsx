import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from '@/lib/router-compat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Users, FileText, Clock, CheckCircle2, Circle, User, Building, Mail, Phone, AlertCircle, Filter, Eye, ExternalLink, Download, Loader2, Camera } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { validatePlanningShareToken, getPublicCoordinationData } from '@/utils/tokenUtils';
import PhotoListReadOnly from '@/components/mon-jour-m/PhotoListReadOnly';
import { supabase } from '@/integrations/supabase/client';

interface WeddingData {
  coordination: any;
  tasks: any[];
  teamMembers: any[];
  documents: any[];
  pinterestLinks: any[];
}

const JourMVue: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [weddingData, setWeddingData] = useState<WeddingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  // Lien dédié à un membre de l'équipe : ?membre=<id> n'affiche que ses tâches
  const dedicatedMemberId = searchParams.get('membre');
  const [selectedTeamMember, setSelectedTeamMember] = useState<string>(dedicatedMemberId || 'all');
  const [filteredTasks, setFilteredTasks] = useState<any[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [coordinationId, setCoordinationId] = useState<string | null>(null);

  useEffect(() => {
    console.log('🚀 JourMVue component mounted with token:', token);
    if (token) {
      loadSharedData(token);
    } else {
      setError('Token de partage manquant');
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!coordinationId || !token) return;

    const refreshSharedData = () => {
      loadSharedData(token, false);
    };
    const channel = supabase
      .channel(`jour-m-public-${coordinationId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wedding_coordination', filter: `id=eq.${coordinationId}` }, refreshSharedData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coordination_planning', filter: `coordination_id=eq.${coordinationId}` }, refreshSharedData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coordination_team', filter: `coordination_id=eq.${coordinationId}` }, refreshSharedData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coordination_documents', filter: `coordination_id=eq.${coordinationId}` }, refreshSharedData)
      .subscribe();

    // Les visiteurs anonymes ne reçoivent plus les événements Realtime des tables
    // coordination (lecture publique fermée pour sécurité) : rechargement automatique
    // toutes les 60 s pour que le planning partagé reste à jour le jour J.
    const refreshInterval = window.setInterval(refreshSharedData, 60000);

    return () => {
      window.clearInterval(refreshInterval);
      supabase.removeChannel(channel);
    };
  }, [coordinationId, token]);

  useEffect(() => {
    if (weddingData?.tasks) {
      filterTasks();
    }
  }, [selectedTeamMember, weddingData?.tasks]);

  const loadSharedData = async (shareToken: string, showLoader = true) => {
    console.log('📊 Loading shared data for token:', shareToken);
    
    try {
      if (showLoader) setLoading(true);
      
      // Valider le token avec la nouvelle fonction simplifiée
      const { isValid, coordinationId } = await validatePlanningShareToken(shareToken);
      
      console.log('✅ Planning token validation result:', { isValid, coordinationId });
      
      if (!isValid || !coordinationId) {
        setError('Token de partage invalide ou expiré');
        setLoading(false);
        return;
      }

      setCoordinationId(coordinationId);

      // Récupérer les données publiques
      const weddingDataResult = await getPublicCoordinationData(coordinationId);
      
      console.log('📦 Final wedding data:', weddingDataResult);
      setWeddingData(weddingDataResult);
    } catch (error) {
      console.error('❌ Error loading shared data:', error);
      const message = typeof error === 'object' && error !== null && 'message' in error ? error.message : undefined;
      setError(`Erreur lors du chargement des données: ${message}`);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const filterTasks = () => {
    if (!weddingData?.tasks) return;

    if (selectedTeamMember === 'all') {
      setFilteredTasks(weddingData.tasks);
    } else {
      const filtered = weddingData.tasks.filter(task => {
        if (!task.assigned_to || !Array.isArray(task.assigned_to)) return false;
        return task.assigned_to.includes(selectedTeamMember);
      });
      setFilteredTasks(filtered);
    }
  };

  const formatTime = (timeString?: string) => {
    if (!timeString) return 'Heure non définie';
    
    try {
      // Si c'est déjà au format HH:MM, on le retourne tel quel
      if (/^\d{2}:\d{2}$/.test(timeString)) {
        return timeString;
      }
      
      // Sinon, on essaie de parser comme une date
      const date = new Date(timeString);
      if (isNaN(date.getTime())) {
        console.warn('formatTime: Invalid date string:', timeString);
        return 'Heure non définie';
      }
      
      return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Europe/Paris'
      });
    } catch (error) {
      console.error('Error formatting time:', error);
      return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-600" />;
      default: return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const { exportPublicPlanningToPDF } = await import('@/services/publicPlanningExportService');
      const success = await exportPublicPlanningToPDF({
        coordination,
        tasks: filteredTasks,
        teamMembers,
        documents,
        pinterestLinks
      }, `${coordination.title || 'Planning'}_${new Date().toISOString().split('T')[0]}.pdf`);
      
      if (!success) {
        alert('Erreur lors de l\'export PDF');
      }
    } catch (error) {
      console.error('Erreur export PDF:', error);
      alert('Erreur lors de l\'export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-wedding-olive mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du planning...</p>
        </div>
      </div>
    );
  }

  if (error || !weddingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Accès impossible</h1>
          <p className="text-gray-600 mb-4">{error || 'Données non trouvées'}</p>
          <div className="bg-gray-100 p-4 rounded-lg text-left text-sm">
            <p className="font-medium text-gray-800 mb-2">Informations de débogage :</p>
            <p className="text-gray-600">Token: {token || 'Non fourni'}</p>
            <p className="text-gray-600">URL: {window.location.href}</p>
            <p className="text-gray-600">Navigation privée: {navigator.cookieEnabled ? 'Non' : 'Possible'}</p>
          </div>
        </div>
      </div>
    );
  }

  const { coordination, tasks, teamMembers, documents, pinterestLinks } = weddingData;
  
  // Filtrage des équipes avec gestion "Autre prestataire"
  const dedicatedMember = dedicatedMemberId ? teamMembers.find((m) => m.id === dedicatedMemberId) : null;
  const people = teamMembers.filter(m => m.type === 'person' && m.role !== 'Autre prestataire');
  const vendors = teamMembers.filter(m => m.type === 'vendor' || m.role === 'Autre prestataire');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* En-tête */}
      <div className="bg-white shadow-xs border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-serif text-wedding-black mb-2">
              {coordination.title}
            </h1>
            <p className="text-gray-600">
              {dedicatedMember ? `Feuille de route — ${dedicatedMember.name} (${dedicatedMember.role})` : 'Planning partagé du mariage'}
            </p>
            {coordination.wedding_date && (
              <p className="text-sm text-wedding-olive font-medium mt-2">
                {new Date(coordination.wedding_date).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            )}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4 max-w-md mx-auto">
              <p className="text-sm text-blue-700">
                <strong>Mode consultation :</strong> Ce planning est en lecture seule. 
                Contactez les mariés pour toute modification.
              </p>
            </div>
            
            {/* Bouton Export PDF principal bien visible */}
            <div className="mt-6">
              <Button
                onClick={handleExportPDF}
                disabled={isExporting}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Export en cours...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Exporter en PDF
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-6xl pb-20 md:pb-6">
        <Tabs defaultValue="planning" className="w-full">
          {/* Navigation desktop */}
          <TabsList className="hidden md:grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="planning" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Planning ({tasks.length})
            </TabsTrigger>
            <TabsTrigger value="photos" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Photos
            </TabsTrigger>
            <TabsTrigger value="equipe" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Équipe ({teamMembers.length})
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Documents ({documents.length})
            </TabsTrigger>
            <TabsTrigger value="pinterest" className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4" />
              Pinterest ({pinterestLinks?.length || 0})
            </TabsTrigger>
          </TabsList>
          
          {/* Navigation mobile fixe en bas */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t md:hidden z-50 shadow-lg">
            <TabsList className="grid w-full grid-cols-5 rounded-none h-20 bg-white">
              <TabsTrigger 
                value="planning" 
                className="flex flex-col items-center justify-center gap-1 text-xs h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary px-1"
              >
                <Calendar className="h-5 w-5" />
                <span className="text-[10px] leading-tight text-center">Planning</span>
              </TabsTrigger>
              <TabsTrigger 
                value="photos" 
                className="flex flex-col items-center justify-center gap-1 text-xs h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary px-1"
              >
                <Camera className="h-5 w-5" />
                <span className="text-[10px] leading-tight text-center">Photos</span>
              </TabsTrigger>
              <TabsTrigger 
                value="equipe" 
                className="flex flex-col items-center justify-center gap-1 text-xs h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary px-1"
              >
                <Users className="h-5 w-5" />
                <span className="text-[10px] leading-tight text-center">Équipe</span>
              </TabsTrigger>
              <TabsTrigger 
                value="documents" 
                className="flex flex-col items-center justify-center gap-1 text-xs h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary px-1"
              >
                <FileText className="h-5 w-5" />
                <span className="text-[10px] leading-tight text-center">Docs</span>
              </TabsTrigger>
              <TabsTrigger 
                value="pinterest" 
                className="flex flex-col items-center justify-center gap-1 text-xs h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary px-1"
              >
                <ExternalLink className="h-5 w-5" />
                <span className="text-[10px] leading-tight text-center">Pinterest</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Onglet Planning */}
          <TabsContent value="planning">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <CardTitle>Timeline du jour J</CardTitle>
                  
                  {/* Filtre par équipe */}
                  {teamMembers.length > 0 && !dedicatedMember && (
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Filter className="h-4 w-4 text-gray-500 shrink-0" />
                      <Select value={selectedTeamMember} onValueChange={setSelectedTeamMember}>
                        <SelectTrigger className="w-full sm:w-48">
                          <SelectValue placeholder="Filtrer par membre" />
                        </SelectTrigger>
                        <SelectContent position="popper" sideOffset={4} className="max-h-[60vh] overflow-y-auto w-[var(--radix-select-trigger-width)]">
                          <SelectItem value="all">Voir toutes les tâches</SelectItem>
                          {teamMembers.map((member) => (
                            <SelectItem key={member.id} value={member.id}>
                              {member.name} ({member.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                </div>
              </CardHeader>
              <CardContent>
                 {filteredTasks.length > 0 ? (
                   <div className="space-y-3 md:space-y-4">
                     {filteredTasks.map((task) => (
                       <div key={task.id} className="p-3 md:p-4 border rounded-lg bg-white shadow-xs">
                  <div className="flex flex-col gap-4">
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <div className="shrink-0 mt-1">
                                {getStatusIcon(task.status)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className={`font-medium text-sm md:text-base leading-relaxed mb-2 ${task.status === 'completed' ? 'line-through text-gray-500' : ''}`}>
                                  {task.title}
                                </h3>
                                {task.description && (
                                  <div className="mb-3">
                                    <p className="text-xs md:text-sm text-gray-600 break-words leading-relaxed">{task.description}</p>
                                  </div>
                                )}
                                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                  <Badge variant="outline" className="text-xs">{task.duration} min</Badge>
                                  {task.priority === 'low' && (
                                    <Badge className={`${getPriorityColor(task.priority)} text-xs`}>
                                      Faible
                                    </Badge>
                                  )}
                                  <span className="capitalize">{task.category}</span>
                                </div>
                              </div>
                            </div>
                           
                           <div className="flex flex-col md:text-right gap-2">
                             {task.start_time && (
                               <div className="text-xs md:text-sm font-medium">
                                 {formatTime(task.start_time)}
                                 {task.end_time && (
                                   <span className="text-gray-500 ml-1">
                                     - {formatTime(task.end_time)}
                                   </span>
                                 )}
                               </div>
                             )}
                             
                             {task.assigned_to && Array.isArray(task.assigned_to) && task.assigned_to.length > 0 && (
                               <div className="flex flex-wrap gap-1">
                                 {task.assigned_to.map((memberId: string) => {
                                   const member = teamMembers.find(m => m.id === memberId);
                                   return member ? (
                                     <Badge key={memberId} variant="secondary" className="text-xs">
                                       <User className="h-3 w-3 mr-1" />
                                       <span className="truncate max-w-20 md:max-w-none">{member.name}</span>
                                     </Badge>
                                   ) : null;
                                 })}
                               </div>
                             )}
                           </div>
                         </div>
                       </div>
                     ))}
                   </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>
                      {selectedTeamMember === 'all' 
                        ? 'Aucune tâche planifiée' 
                        : 'Aucune tâche assignée à ce membre'
                      }
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Photos */}
          <TabsContent value="photos">
            <PhotoListReadOnly coordinationId={coordination.id} />
          </TabsContent>

          {/* Onglet Équipe */}
          <TabsContent value="equipe">
            <div className="space-y-6">
              {/* Personnes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Personnes ({people.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                   {people.length > 0 ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                       {people.map((member) => (
                         <div key={member.id} className="border rounded-lg p-3 md:p-4">
                           <div className="flex items-center gap-3">
                           {member.photo_url ? (
                             <img src={member.photo_url} alt={member.name} loading="lazy" className="h-14 w-14 rounded-full object-cover object-top border border-border shrink-0" />
                           ) : (
                             <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center font-serif text-lg text-muted-foreground shrink-0" aria-hidden="true">{(member.name || '?').charAt(0).toUpperCase()}</div>
                           )}
                           <h3 className="font-medium text-sm md:text-base break-words">{member.name}</h3>
                           </div>
                           <Badge variant="outline" className="mt-1 mb-2 text-xs">
                             {member.role}
                           </Badge>
                           <div className="space-y-2 text-xs md:text-sm text-gray-600">
                             {member.email && (
                               <div className="flex items-start gap-2">
                                 <Mail className="h-3 w-3 md:h-4 md:w-4 mt-0.5 shrink-0" />
                                 <span className="break-all leading-tight">{member.email}</span>
                               </div>
                             )}
                             {member.phone && (
                               <div className="flex items-center gap-2">
                                 <Phone className="h-3 w-3 md:h-4 md:w-4 shrink-0" />
                                 <a href={`tel:${member.phone}`} className="text-blue-600 hover:underline break-all">
                                   {member.phone}
                                 </a>
                               </div>
                             )}
                             {member.instagram && (
                               <a href={`https://instagram.com/${member.instagram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-wedding-olive hover:underline">
                                 <Camera className="h-3 w-3 md:h-4 md:w-4 shrink-0" />
                                 @{member.instagram}
                               </a>
                             )}
                           </div>
                         </div>
                       ))}
                     </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Aucune personne dans l'équipe</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Prestataires */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Prestataires ({vendors.length})
                  </CardTitle>
                </CardHeader>
                 <CardContent>
                   {vendors.length > 0 ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                       {vendors.map((member) => (
                         <div key={member.id} className="border rounded-lg p-3 md:p-4">
                           <div className="flex items-center gap-3">
                           {member.photo_url ? (
                             <img src={member.photo_url} alt={member.name} loading="lazy" className="h-14 w-14 rounded-full object-cover object-top border border-border shrink-0" />
                           ) : (
                             <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center font-serif text-lg text-muted-foreground shrink-0" aria-hidden="true">{(member.name || '?').charAt(0).toUpperCase()}</div>
                           )}
                           <h3 className="font-medium text-sm md:text-base break-words">{member.name}</h3>
                           </div>
                           <Badge variant="outline" className="mt-1 mb-2 bg-blue-50 text-blue-700 text-xs">
                             {member.role}
                           </Badge>
                           <div className="space-y-2 text-xs md:text-sm text-gray-600">
                             {member.email && (
                               <div className="flex items-start gap-2">
                                 <Mail className="h-3 w-3 md:h-4 md:w-4 mt-0.5 shrink-0" />
                                 <span className="break-all leading-tight">{member.email}</span>
                               </div>
                             )}
                             {member.phone && (
                               <div className="flex items-center gap-2">
                                 <Phone className="h-3 w-3 md:h-4 md:w-4 shrink-0" />
                                 <a href={`tel:${member.phone}`} className="text-blue-600 hover:underline break-all">
                                   {member.phone}
                                 </a>
                               </div>
                             )}
                             {member.instagram && (
                               <a href={`https://instagram.com/${member.instagram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-wedding-olive hover:underline">
                                 <Camera className="h-3 w-3 md:h-4 md:w-4 shrink-0" />
                                 @{member.instagram}
                               </a>
                             )}
                             {member.notes && (
                               <div className="mt-2 p-2 bg-gray-50 rounded-sm text-xs leading-relaxed">
                                 <strong className="block mb-1">Notes:</strong> 
                                 <span className="break-words">{member.notes}</span>
                               </div>
                             )}
                           </div>
                         </div>
                       ))}
                     </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Aucun prestataire dans l'équipe</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Onglet Documents */}
          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Documents partagés</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Les documents sont visibles en consultation uniquement pour des raisons de confidentialité.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {documents.length > 0 ? (
                  <div className="space-y-3">
                      {documents.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-gray-400" />
                            <div>
                              <h3 className="font-medium">{doc.title}</h3>
                              {doc.description && (
                                <p className="text-sm text-gray-600 mt-1">{doc.description}</p>
                              )}
                              <p className="text-sm text-gray-500 capitalize">{doc.category}</p>
                            </div>
                          </div>
                           <div className="flex items-center gap-2">
                             {doc.file_url && (
                               <div className="flex gap-2">
                                 <Button 
                                   variant="outline" 
                                   size="sm"
                                   onClick={() => {
                                     try {
                                       // Construire l'URL publique directe pour Supabase Storage
                                       let publicUrl = doc.file_url;
                                       
                                       // Si c'est une URL signée Supabase, la convertir en URL publique
                                       if (doc.file_url.includes('supabase') && doc.file_url.includes('/storage/v1/object/sign/')) {
                                         publicUrl = doc.file_url.replace('/storage/v1/object/sign/', '/storage/v1/object/public/');
                                       }
                                       
                                       window.open(publicUrl, '_blank');
                                     } catch (error) {
                                       console.error('Erreur lors de l\'ouverture du document:', error);
                                       // Fallback vers l'URL originale
                                       window.open(doc.file_url, '_blank');
                                     }
                                   }}
                                 >
                                   <Eye className="h-4 w-4 mr-1" />
                                   Visualiser
                                 </Button>
                                 <Button 
                                   variant="ghost" 
                                   size="sm"
                                   onClick={() => {
                                     try {
                                       const link = document.createElement('a');
                                       link.href = doc.file_url;
                                       link.download = doc.title;
                                       link.target = '_blank';
                                       document.body.appendChild(link);
                                       link.click();
                                       document.body.removeChild(link);
                                     } catch (error) {
                                       console.error('Erreur lors du téléchargement:', error);
                                       window.open(doc.file_url, '_blank');
                                     }
                                   }}
                                 >
                                   <Download className="h-4 w-4 mr-1" />
                                   Télécharger
                                 </Button>
                               </div>
                             )}
                             <p className="text-xs text-gray-400">
                               {new Date(doc.created_at).toLocaleDateString('fr-FR')}
                             </p>
                           </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun document partagé</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Pinterest */}
          <TabsContent value="pinterest">
            <Card>
              <CardHeader>
                <CardTitle>Inspirations Pinterest</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Découvrez les inspirations Pinterest sélectionnées pour ce mariage
                </p>
              </CardHeader>
              <CardContent>
                {pinterestLinks && pinterestLinks.length > 0 ? (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {pinterestLinks.map((link: any) => (
                      <Card key={link.id} className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <ExternalLink className="h-5 w-5 text-pink-500" />
                            <h3 className="font-medium">{link.title}</h3>
                          </div>
                        </div>

                        {link.description && (
                          <p className="text-sm text-gray-600 mb-3">{link.description}</p>
                        )}

                        <div className="border rounded-lg overflow-hidden mb-3">
                          <div className="aspect-video relative bg-gray-100 flex items-center justify-center">
                            <div className="text-center">
                              <div className="text-4xl mb-2">📌</div>
                              <p className="text-sm text-gray-600">Inspiration Pinterest</p>
                            </div>
                          </div>
                        </div>

                        <a 
                          href={link.pinterest_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm inline-flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Voir sur Pinterest
                        </a>

                        <div className="text-xs text-gray-400 mt-2">
                          Ajouté le {new Date(link.created_at).toLocaleDateString('fr-FR')}
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <ExternalLink className="h-12 w-12 mx-auto mb-4 opacity-50 text-pink-400" />
                    <p>Aucune inspiration Pinterest partagée</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default JourMVue;
