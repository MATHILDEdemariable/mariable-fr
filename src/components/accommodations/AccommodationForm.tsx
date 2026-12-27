import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { BedDouble, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useWeddingScope } from '@/hooks/useWeddingScope';
import { guestSyncKey } from '@/lib/guestSeatingSync';
import { extractAccommodationFromGuestNotes } from '@/lib/dietaryFamilies';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accommodation, useAccommodations } from '@/hooks/useAccommodations';

const formSchema = z.object({
  nom_logement: z.string().min(1, 'Le nom est requis'),
  type_logement: z.string().min(1, 'Le type est requis'),
  nombre_chambres: z.number().min(1, 'Au moins 1 chambre'),
  capacite_totale: z.number().min(1, 'Au moins 1 personne'),
  statut: z.enum(['non_reserve', 'reserve', 'paye']),
  prix_par_nuit: z.number().optional().nullable(),
  date_arrivee: z.string().optional().nullable(),
  date_depart: z.string().optional().nullable(),
  adresse: z.string().optional().nullable(),
  contact: z.string().optional().nullable(),
  commentaires: z.string().optional().nullable(),
  guests: z.string().optional(),
});

interface AccommodationFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  accommodation?: Accommodation;
}

export const AccommodationForm = ({
  open,
  onOpenChange,
  onSubmit,
  accommodation,
}: AccommodationFormProps) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nom_logement: '',
      type_logement: 'hotel',
      nombre_chambres: 1,
      capacite_totale: 2,
      statut: 'non_reserve',
      prix_par_nuit: null,
      date_arrivee: null,
      date_depart: null,
      adresse: null,
      contact: null,
      commentaires: null,
      guests: '',
    },
  });

  const { i18n } = useTranslation();
  const isEnglish = i18n.language?.startsWith('en');
  const { weddingId } = useWeddingScope();
  const { data: accommodations = [] } = useAccommodations();
  const [guestSearch, setGuestSearch] = useState('');

  // Passerelle liste d'invités -> hébergement : invités du mariage (hors absents), avec leur demande d'hébergement
  const { data: guestListGuests = [] } = useQuery({
    queryKey: ['accommodation-guest-picker', weddingId],
    enabled: open,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<Array<{ id: string; name: string; accommodationWish: string | null }>> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      let query: any = supabase.from('wedding_guest_list').select('id, guest_first_name, guest_last_name, notes, rsvp_status');
      query = weddingId ? query.eq('wedding_id', weddingId) : query.eq('user_id', user.id);
      const { data, error } = await query.order('guest_first_name');
      if (error) {
        console.error('❌ AccommodationForm: chargement des invités impossible', error);
        return [];
      }
      return (data || [])
        .filter((guest: any) => guest.rsvp_status !== 'declined')
        .map((guest: any) => ({
          id: guest.id as string,
          name: `${guest.guest_first_name ?? ''} ${guest.guest_last_name === '-' ? '' : guest.guest_last_name ?? ''}`.replace(/\s+/g, ' ').trim(),
          accommodationWish: extractAccommodationFromGuestNotes(guest.notes),
        }))
        .filter((guest: { name: string }) => guest.name);
    },
  });

  const assignedGuestsValue = form.watch('guests') || '';
  const unavailableGuestKeys = new Set([
    ...assignedGuestsValue.split(',').map(guestSyncKey),
    ...accommodations.filter((item) => item.id !== accommodation?.id).flatMap((item) => (item.guests || []).map(guestSyncKey)),
  ]);
  const availableGuests = guestListGuests
    .filter((guest) => !unavailableGuestKeys.has(guestSyncKey(guest.name)))
    .filter((guest) => guestSyncKey(guest.name).includes(guestSyncKey(guestSearch)) || !guestSearch.trim())
    .sort((first, second) => Number(!!second.accommodationWish) - Number(!!first.accommodationWish));

  const handleAddGuestFromList = (guestName: string) => {
    const currentNames = assignedGuestsValue.split(',').map((name) => name.trim()).filter(Boolean);
    form.setValue('guests', [...currentNames, guestName].join(', '), { shouldDirty: true });
  };

  // Reset form when accommodation changes or modal opens
  useEffect(() => {
    if (open) {
      if (accommodation) {
        form.reset({
          ...accommodation,
          guests: accommodation.guests?.join(', ') || '',
        });
      } else {
        form.reset({
          nom_logement: '',
          type_logement: 'hotel',
          nombre_chambres: 1,
          capacite_totale: 2,
          statut: 'non_reserve',
          prix_par_nuit: null,
          date_arrivee: null,
          date_depart: null,
          adresse: null,
          contact: null,
          commentaires: null,
          guests: '',
        });
      }
    }
  }, [accommodation, open, form]);

  const handleSubmit = (data: z.infer<typeof formSchema>) => {
    const guestsArray = data.guests
      ?.split(',')
      .map((g) => g.trim())
      .filter(Boolean) || [];

    const submitData = {
      ...data,
      guests: guestsArray,
    };

    if (accommodation) {
      onSubmit({ id: accommodation.id, ...submitData });
    } else {
      onSubmit(submitData);
    }
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {accommodation ? 'Modifier le logement' : 'Ajouter un logement'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nom_logement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom du logement *</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Hôtel du Château" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type_logement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type de logement *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="hotel">Hôtel</SelectItem>
                        <SelectItem value="chambre_hote">Chambre d'hôte</SelectItem>
                        <SelectItem value="airbnb">Airbnb</SelectItem>
                        <SelectItem value="famille">Famille</SelectItem>
                        <SelectItem value="autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nombre_chambres"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de chambres *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="capacite_totale"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacité totale *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="statut"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="non_reserve">Non réservé</SelectItem>
                        <SelectItem value="reserve">Réservé</SelectItem>
                        <SelectItem value="paye">Payé</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="prix_par_nuit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prix par nuit (€)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) =>
                          field.onChange(e.target.value ? parseFloat(e.target.value) : null)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date_arrivee"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date d'arrivée</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date_depart"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de départ</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="guests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invités assignés (séparés par des virgules)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Marie Dupont, Jean Martin" {...field} />
                  </FormControl>
                  <FormMessage />
                  <div className="border border-border p-3 space-y-2">
                    <p className="text-sm font-medium">{isEnglish ? 'Add from your guest list' : 'Ajouter depuis votre liste d’invités'}</p>
                    {guestListGuests.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        {isEnglish ? 'No guests yet: import your list in Guests first, then pick them here.' : 'Aucun invité pour l’instant : importez d’abord votre liste dans Invités, puis choisissez-les ici.'}
                      </p>
                    ) : (
                      <>
                        <Input
                          value={guestSearch}
                          onChange={(event) => setGuestSearch(event.target.value)}
                          placeholder={isEnglish ? 'Search a guest…' : 'Rechercher un invité…'}
                          aria-label={isEnglish ? 'Search a guest' : 'Rechercher un invité'}
                        />
                        {availableGuests.length === 0 ? (
                          <p className="text-xs text-muted-foreground">{isEnglish ? 'All matching guests already have a lodging.' : 'Tous les invités correspondants ont déjà un logement.'}</p>
                        ) : (
                          <ul className="max-h-44 overflow-y-auto space-y-1" aria-label={isEnglish ? 'Guests without lodging' : 'Invités sans logement'}>
                            {availableGuests.map((guest) => (
                              <li key={guest.id}>
                                <button
                                  type="button"
                                  onClick={() => handleAddGuestFromList(guest.name)}
                                  className="w-full min-h-[44px] flex items-center gap-2 px-2 text-left text-sm border border-transparent hover:border-wedding-olive hover:bg-wedding-olive/5"
                                >
                                  <Plus className="h-4 w-4 shrink-0 text-wedding-olive" aria-hidden="true" />
                                  <span className="font-medium">{guest.name}</span>
                                  {guest.accommodationWish && (
                                    <span className="flex items-center gap-1 text-xs text-wedding-olive min-w-0">
                                      <BedDouble className="h-3 w-3 shrink-0" aria-hidden="true" />
                                      <span className="truncate">{guest.accommodationWish}</span>
                                    </span>
                                  )}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="adresse"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adresse</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Rue de la Paix, Paris" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact</FormLabel>
                  <FormControl>
                    <Input placeholder="Tél, email" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="commentaires"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Commentaires</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Notes supplémentaires..."
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit">
                {accommodation ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
