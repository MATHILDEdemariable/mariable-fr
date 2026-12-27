
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Clock, Users, Sparkles, Loader2, Lightbulb, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { PlanningEvent } from '../wedding-day/types/planningTypes';
import { addMinutes } from 'date-fns';

interface PersonalizedTask {
  title: string;
  description: string;
  start_time: string;
  duration: number;
  category: string;
  priority: 'low' | 'medium' | 'high';
  assigned_role: string;
  day?: string;
  notes?: string;
}

interface PersonalizedScenarioTabProps {
  onSelectSuggestion: (suggestion: { title: string; description: string; category: string; priority: string; duration: number }) => Promise<void>;
  onClose: () => void;
  onPlanningGenerated?: (events: PlanningEvent[]) => void;
  premiumAction?: {
    executeAction: (action: () => void) => void;
    showPremiumModal: boolean;
    closePremiumModal: () => void;
    isPremium: boolean;
    loading: boolean;
    feature: string;
    description: string | undefined;
  };
}

const PersonalizedScenarioTab: React.FC<PersonalizedScenarioTabProps> = ({
  onSelectSuggestion,
  onClose,
  onPlanningGenerated,
  premiumAction
}) => {
  const [scenario, setScenario] = useState('');
  const [referenceTime, setReferenceTime] = useState('15:00');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTasks, setGeneratedTasks] = useState<PersonalizedTask[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const { toast } = useToast();
  const { t } = useTranslation('monJourM');

  const handleGenerate = async () => {
    if (!scenario.trim()) {
      toast({
        title: t('scenario.toast.scenarioRequired'),
        description: t('scenario.toast.scenarioRequiredDesc'),
        variant: "destructive"
      });
      return;
    }

    if (!referenceTime) {
      toast({
        title: t('scenario.toast.timeRequired'),
        description: t('scenario.toast.timeRequiredDesc'),
        variant: "destructive"
      });
      return;
    }

    // Bloquer l'action si l'utilisateur n'est pas premium
    if (premiumAction) {
      premiumAction.executeAction(generatePersonalizedPlanning);
    } else {
      generatePersonalizedPlanning();
    }
  };

  const generatePersonalizedPlanning = async () => {

    console.log('🎯 Generating personalized planning from scenario with reference time:', referenceTime);
    setIsGenerating(true);
    
    try {
      // Créer un prompt enrichi avec l'heure de référence
      const enrichedPrompt = `
Heure de cérémonie/référence : ${referenceTime}

Scénario personnalisé :
${scenario.trim()}

Instructions spécifiques :
- Utilisez ${referenceTime} comme heure de référence principale pour organiser le planning
- Organisez tous les événements autour de cette heure clé
- Prévoyez les préparatifs AVANT cette heure de référence
- Planifiez les événements suivants (cocktail, repas, soirée) APRÈS cette heure
- Incluez des temps de buffer réalistes entre les activités
- Adaptez les horaires selon le type d'événement décrit
`;

      const { data, error } = await supabase.functions.invoke('ai-wedding-planner', {
        body: {
          scenario: enrichedPrompt,
          weddingDate: new Date().toISOString().split('T')[0],
          guestCount: 50,
          ceremonyTime: referenceTime
        }
      });

      if (error) {
        console.error('❌ Error calling AI wedding planner:', error);
        throw error;
      }

      console.log('✅ AI planning generated with reference time:', data);
      
      if (data.tasks && Array.isArray(data.tasks)) {
        setGeneratedTasks(data.tasks);
        setSummary(data.summary || '');
        
        // Sélectionner automatiquement toutes les tâches générées
        const allTaskIds = data.tasks.map((_: unknown, index: number) => index.toString());
        setSelectedTasks(allTaskIds);
        
        toast({
          title: t('scenario.toast.generated'),
          description: t('scenario.toast.generatedDesc', { count: data.tasks.length, time: referenceTime })
        });
      } else {
        throw new Error('Format de réponse invalide de l\'IA');
      }

    } catch (error) {
      console.error('❌ Error generating personalized planning:', error);
      
      const rawErrorMessage = typeof error === 'object' && error !== null && 'message' in error ? error.message : undefined;
      const errorMessage = typeof rawErrorMessage === 'string' ? rawErrorMessage : '';
      let userMessage = t('scenario.toast.errorDefault');
      
      if (errorMessage.includes('Rate limit') || errorMessage.includes('429')) {
        userMessage = t('scenario.toast.errorRate');
      } else if (errorMessage.includes('Crédits') || errorMessage.includes('épuisés') || errorMessage.includes('402')) {
        userMessage = t('scenario.toast.errorCredits');
      } else if (errorMessage.includes('parse') || errorMessage.includes('Invalid')) {
        userMessage = t('scenario.toast.errorParse');
      }
      
      toast({
        title: t('scenario.toast.error'),
        description: `${userMessage}\n\n${t('scenario.toast.errorHint')}`,
        variant: "destructive",
        duration: 7000
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Conversion des tâches IA en événements de planning basés sur l'heure de référence
  const convertTasksToPlanningEvents = (tasks: PersonalizedTask[]): PlanningEvent[] => {
    const [refHours = NaN, refMinutes = NaN] = referenceTime.split(':').map(Number);
    const referenceDateTime = new Date();
    referenceDateTime.setHours(refHours, refMinutes, 0, 0);

    // Séparer les tâches pré-cérémonie et post-cérémonie
    const preCeremonyTasks: PersonalizedTask[] = [];
    const ceremonyTask: PersonalizedTask | null = tasks.find(task => 
      task.category === 'ceremonie' || task.title.toLowerCase().includes('cérémonie')
    ) || null;
    const postCeremonyTasks: PersonalizedTask[] = [];

    tasks.forEach(task => {
      if (task === ceremonyTask) return; // Skip, on la traite séparément
      
      if (task.category === 'preparation' || task.category === 'préparatifs_final' || 
          task.title.toLowerCase().includes('préparation') || 
          task.title.toLowerCase().includes('préparatif')) {
        preCeremonyTasks.push(task);
      } else {
        postCeremonyTasks.push(task);
      }
    });

    const events: PlanningEvent[] = [];
    
    // 1. Traiter les tâches pré-cérémonie (en remontant depuis l'heure de référence)
    let currentTime = new Date(referenceDateTime);
    for (let i = preCeremonyTasks.length - 1; i >= 0; i--) {
      const task = preCeremonyTasks[i];
      if (!task) continue;
      currentTime = addMinutes(currentTime, -(task.duration + 15)); // 15 min de buffer
      
      events.unshift({
        id: crypto.randomUUID(),
        title: task.title,
        category: task.category === 'ceremonie' ? 'cérémonie' : 
                 task.category === 'preparation' ? 'préparatifs_final' :
                 task.category === 'photo' ? 'photos' :
                 task.category === 'reception' ? 'cocktail' :
                 task.category === 'party' ? 'soiree' : 'personnalisé',
        startTime: new Date(currentTime),
        endTime: addMinutes(currentTime, task.duration),
        duration: task.duration,
        type: 'custom',
        notes: task.description + (task.notes ? ` • ${task.notes}` : ''),
      });
    }

    // 2. Ajouter la cérémonie à l'heure de référence
    if (ceremonyTask) {
      events.push({
        id: crypto.randomUUID(),
        title: ceremonyTask.title,
        category: 'cérémonie',
        startTime: new Date(referenceDateTime),
        endTime: addMinutes(referenceDateTime, ceremonyTask.duration),
        duration: ceremonyTask.duration,
        type: 'custom',
        notes: ceremonyTask.description + (ceremonyTask.notes ? ` • ${ceremonyTask.notes}` : ''),
        
      });
    }

    // 3. Traiter les tâches post-cérémonie
    currentTime = ceremonyTask ? 
      addMinutes(referenceDateTime, ceremonyTask.duration + 15) : 
      addMinutes(referenceDateTime, 45); // Si pas de cérémonie, décaler de 45 min par défaut

    postCeremonyTasks.forEach(task => {
      events.push({
        id: crypto.randomUUID(),
        title: task.title,
        category: task.category === 'ceremonie' ? 'cérémonie' : 
                 task.category === 'preparation' ? 'préparatifs_final' :
                 task.category === 'photo' ? 'photos' :
                 task.category === 'reception' ? 'cocktail' :
                 task.category === 'party' ? 'soiree' : 'personnalisé',
        startTime: new Date(currentTime),
        endTime: addMinutes(currentTime, task.duration),
        duration: task.duration,
        type: 'custom',
        notes: task.description + (task.notes ? ` • ${task.notes}` : ''),
        
      });
      
      currentTime = addMinutes(currentTime, task.duration + 15); // 15 min de buffer
    });
    
    return events;
  };

  const handleTaskToggle = (taskIndex: number) => {
    const taskId = taskIndex.toString();
    setSelectedTasks(prev => 
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const handleAddSelected = async () => {
    const tasksToAdd = generatedTasks.filter((_, index) => 
      selectedTasks.includes(index.toString())
    );
    
    if (tasksToAdd.length === 0) {
      toast({
        title: t('scenario.toast.noneSelected'),
        description: t('scenario.toast.noneSelectedDesc'),
        variant: "destructive"
      });
      return;
    }

    try {
      if (onPlanningGenerated) {
        console.log('🔄 Converting AI tasks to planning events with reference time:', referenceTime);
        const planningEvents = convertTasksToPlanningEvents(tasksToAdd);
        await onPlanningGenerated(planningEvents);
      } else {
        // Fallback vers l'ancienne méthode
        for (const task of tasksToAdd) {
          await onSelectSuggestion({
            title: task.title,
            description: task.description,
            category: task.category,
            priority: task.priority,
            duration: task.duration
          });
        }
      }
      
      toast({
        title: t('scenario.toast.added'),
        description: t('scenario.toast.addedDesc', { count: tasksToAdd.length, time: referenceTime })
      });
      
      setSelectedTasks([]);
      onClose();
    } catch (error) {
      console.error('❌ Error adding tasks:', error);
      toast({
        title: t('scenario.toast.addError'),
        description: t('scenario.toast.addErrorDesc'),
        variant: "destructive"
      });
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

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return t('scenario.priority.high');
      case 'medium': return t('scenario.priority.medium');
      case 'low': return t('scenario.priority.low');
      default: return t('scenario.priority.default');
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="h-5 w-5 text-purple-600" />
          <h3 className="text-lg font-medium">{t('scenario.title')}</h3>
        </div>

        {/* Heure de référence obligatoire */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
              <div className="flex-1">
                <h4 className="font-medium text-blue-800 mb-3">{t('scenario.ceremonyTime')}</h4>
                <div className="space-y-2">
                  <Label htmlFor="referenceTime" className="text-blue-700">
                    {t('scenario.ceremonyLabel')}
                  </Label>
                  <Input
                    id="referenceTime"
                    type="time"
                    value={referenceTime}
                    onChange={(e) => setReferenceTime(e.target.value)}
                    className="w-32 text-lg font-semibold bg-white border-blue-300"
                    required
                  />
                  <p className="text-sm text-blue-600">
                    {t('scenario.ceremonyHelp')}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <p className="text-sm text-gray-600">
          {t('scenario.intro')}
        </p>

        <Textarea
          placeholder={t('scenario.placeholder')}
          value={scenario}
          onChange={(e) => setScenario(e.target.value)}
          className="min-h-[120px] resize-none"
          disabled={isGenerating}
        />

        <Button 
          onClick={handleGenerate}
          disabled={!scenario.trim() || !referenceTime || isGenerating}
          className="bg-purple-600 hover:bg-purple-700"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              {t('scenario.generating')}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              {t('scenario.generate')}
            </>
          )}
        </Button>
      </div>

      {summary && (
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4">
            <h4 className="font-medium text-purple-800 mb-2">{t('scenario.advice')}</h4>
            <p className="text-sm text-purple-700">{summary}</p>
          </CardContent>
        </Card>
      )}

      {generatedTasks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">{t('scenario.generatedTitle')}</h4>
            <Badge variant="secondary">
              {t('scenario.tasksBadge', { count: generatedTasks.length, time: referenceTime })}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto">
            {generatedTasks.map((task, index) => (
              <Card 
                key={index} 
                className={`cursor-pointer transition-all ${
                  selectedTasks.includes(index.toString()) 
                    ? 'ring-2 ring-purple-400 bg-purple-50' 
                    : 'hover:shadow-md'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={selectedTasks.includes(index.toString())}
                      onCheckedChange={() => handleTaskToggle(index)}
                      className="mt-1"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h5 className="font-medium">{task.title}</h5>
                        {task.day && (
                          <Badge variant="outline" className="text-xs">
                            {task.day}
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">
                        {task.description}
                      </p>
                      
                      {task.notes && (
                        <p className="text-xs text-purple-600 mb-3 italic">
                          💡 {task.notes}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 text-xs flex-wrap">
                        {task.start_time && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {task.start_time}
                          </Badge>
                        )}
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {task.duration} {t('scenario.minutes')}
                        </Badge>
                        <Badge className={getPriorityColor(task.priority)}>
                          {getPriorityLabel(task.priority)}
                        </Badge>
                        <Badge variant="secondary">
                          {task.category}
                        </Badge>
                        {task.assigned_role && (
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {task.assigned_role}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              {t('scenario.cancel')}
            </Button>
            <Button 
              onClick={handleAddSelected}
              disabled={selectedTasks.length === 0}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {t('scenario.addSelected', { count: selectedTasks.length })}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalizedScenarioTab;
