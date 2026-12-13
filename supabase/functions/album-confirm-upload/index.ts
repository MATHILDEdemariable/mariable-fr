import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { serviceClient, loadAlbumByToken, MAX_VIDEO_BYTES, MAX_PHOTO_BYTES } from '../_shared/album.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const body = await req.json();
    const token: string = body?.token;
    const storagePath: string = body?.path;
    const thumbPath: string | null = body?.thumbPath ?? null;
    const uploaderName: string = (body?.uploaderName ?? '').toString().trim().slice(0, 60);
    const mimeType: string = body?.mimeType ?? 'application/octet-stream';
    const durationSeconds: number | null =
      body?.durationSeconds != null ? Math.round(Number(body.durationSeconds)) : null;

    if (!token || !storagePath) return json({ error: 'Requête invalide' }, 400);

    const supabase = serviceClient();
    const { album, state } = await loadAlbumByToken(supabase, token);
    if (!album || (state !== 'active' && state !== 'quota')) {
      return json({ error: 'Album indisponible', state }, 403);
    }
    if (!storagePath.startsWith(`${album.id}/`)) {
      return json({ error: 'Chemin invalide' }, 400);
    }

    // Le fichier réellement stocké fait foi : type et taille sont relus dans le stockage, pas dans la requête
    const fileNameInAlbum = storagePath.slice(album.id.length + 1);
    if (!/^[0-9a-f-]{36}\.[a-z0-9]{1,8}$/i.test(fileNameInAlbum)) return json({ error: 'Chemin invalide' }, 400);
    const { data: storedFiles } = await supabase.storage.from('guest-album').list(album.id, { search: fileNameInAlbum, limit: 5 });
    const storedFile = (storedFiles ?? []).find((f) => f.name === fileNameInAlbum);
    const storedSize = Number(storedFile?.metadata?.size ?? 0);
    const storedType = String(storedFile?.metadata?.mimetype ?? '');
    const storedIsVideo = storedType.startsWith('video/');
    const storedIsImage = storedType.startsWith('image/') || /\.(heic|heif)$/i.test(fileNameInAlbum);
    if (!storedFile || !storedSize) return json({ error: 'Fichier introuvable' }, 400);
    if ((!storedIsVideo && !storedIsImage) || storedSize > (storedIsVideo ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES)) {
      await supabase.storage.from('guest-album').remove([storagePath, ...(thumbPath ? [thumbPath] : [])]);
      return json({ error: 'Format ou taille non acceptés' }, 400);
    }
    if (thumbPath && thumbPath !== `${album.id}/thumbs/${fileNameInAlbum.replace(/\.[a-z0-9]+$/i, '.jpg')}`) {
      return json({ error: 'Chemin invalide' }, 400);
    }

    const { data, error } = await supabase
      .from('guest_album_media')
      .insert({
        album_id: album.id,
        uploader_name: uploaderName || null,
        storage_path: storagePath,
        thumb_path: thumbPath,
        mime_type: storedType || mimeType,
        file_size: storedSize,
        duration_seconds: durationSeconds,
        kind: storedIsVideo ? 'video' : 'photo',
      })
      .select('id')
      .single();

    if (error) {
      console.error('❌ insert media failed:', error);
      return json({ error: 'Enregistrement impossible' }, 500);
    }

    return json({ id: data.id }, 200);
  } catch (error) {
    console.error('❌ album-confirm-upload failed:', error);
    return json({ error: 'Erreur serveur' }, 500);
  }
});

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
