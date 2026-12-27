import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_ARTWORKS, INITIAL_CONTACT } from '../data/initialData';
import { isSupabaseEnabled, supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const GalleryContext = createContext(null);
const DEFAULT_IMAGE = '/artworks/art-bpl-birds.png';

function formatTimestamps(dateValue) {
  const dt = dateValue ? new Date(dateValue) : new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(dt.getDate()).padStart(2, '0');
  const month = months[dt.getMonth()];
  const year = dt.getFullYear();
  const hours = String(dt.getHours()).padStart(2, '0');
  const mins = String(dt.getMinutes()).padStart(2, '0');

  return {
    updatedDate: `${month} ${day}, ${year}`,
    updatedTime: `${hours}:${mins}`,
    updatedDisplay: `${day} ${month} ${year} · ${hours}.${mins}`,
  };
}

function serializeSupabaseArtwork(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    price: Number(row.price),
    availability: row.availability,
    status: row.status,
    featured: Boolean(row.featured),
    description: row.description,
    image: row.image_url,
    updatedBy: row.updated_by || 'Admin',
    ...formatTimestamps(row.updated_at),
  };
}

function serializeSupabaseContact(row) {
  if (!row) return INITIAL_CONTACT;
  return {
    whatsappNumber: row.whatsapp_number || '',
    instagramUrl: row.instagram_url || '',
    instagramHandle: row.instagram_handle || '@instagram',
    xUrl: row.x_url || '',
    aboutUs: row.about_us || '',
  };
}

async function uploadImageToSupabase(file) {
  const ext = file.name.split('.').pop() || 'png';
  const filePath = `${Date.now()}-${Math.round(Math.random() * 1e6)}.${ext}`;
  const { error } = await supabase.storage.from('artworks').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) {
    throw new Error(`Upload gambar gagal: ${error.message}`);
  }
  const { data } = supabase.storage.from('artworks').getPublicUrl(filePath);
  return data.publicUrl;
}

function buildArtworkBody(payload, token) {
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  if (payload.imageFile) {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('category', payload.category);
    formData.append('price', String(payload.price ?? 0));
    formData.append('availability', payload.availability || 'Available');
    formData.append('status', payload.status || 'Draft');
    formData.append('featured', payload.featured ? 'true' : 'false');
    formData.append('description', payload.description || '');
    formData.append('imageFile', payload.imageFile);
    return { body: formData, headers: authHeader };
  }

  return {
    body: JSON.stringify({
      title: payload.title,
      category: payload.category,
      price: payload.price ?? 0,
      availability: payload.availability || 'Available',
      status: payload.status || 'Draft',
      featured: Boolean(payload.featured),
      description: payload.description || '',
      image: payload.image || '',
    }),
    headers: { 'Content-Type': 'application/json', ...authHeader },
  };
}

export function GalleryProvider({ children }) {
  const { token, user } = useAuth();
  const [artworks, setArtworks] = useState(INITIAL_ARTWORKS);
  const [contact, setContact] = useState(INITIAL_CONTACT);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const refreshData = useCallback(async () => {
    try {
      if (isSupabaseEnabled && supabase) {
        const [artRes, contactRes] = await Promise.all([
          supabase
            .from('artworks')
            .select('*')
            .order('updated_at', { ascending: false })
            .order('id', { ascending: true }),
          supabase.from('contact_settings').select('*').eq('id', 1).maybeSingle(),
        ]);

        if (artRes.error) throw new Error(artRes.error.message);
        if (contactRes.error) throw new Error(contactRes.error.message);

        setArtworks((artRes.data || []).map(serializeSupabaseArtwork));
        setContact(serializeSupabaseContact(contactRes.data));
        setApiError('');
        return;
      }

      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      const [artRes, contactRes] = await Promise.all([
        fetch('/api/artworks', { headers }),
        fetch('/api/contact'),
      ]);

      if (!artRes.ok || !contactRes.ok) {
        throw new Error('Failed to load data from database API');
      }

      const [artData, contactData] = await Promise.all([
        artRes.json(),
        contactRes.json(),
      ]);

      setArtworks(artData);
      setContact(contactData);
      setApiError('');
    } catch (err) {
      setApiError(err.message || 'Database API is unreachable');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addArtwork = async (payload) => {
    if (isSupabaseEnabled && supabase) {
      const { data: idRows, error: idErr } = await supabase.from('artworks').select('id');
      if (idErr) throw new Error(idErr.message);

      const nextNumber =
        (idRows || []).reduce((max, r) => {
          const match = /^ART-(\d+)$/.exec(r.id);
          return match ? Math.max(max, Number(match[1])) : max;
        }, 0) + 1;
      const newId = `ART-${String(nextNumber).padStart(3, '0')}`;

      const imageUrl = payload.imageFile
        ? await uploadImageToSupabase(payload.imageFile)
        : payload.image || DEFAULT_IMAGE;

      const nowIso = new Date().toISOString();
      const { data, error } = await supabase
        .from('artworks')
        .insert({
          id: newId,
          title: String(payload.title).trim(),
          category: payload.category,
          price: Number(payload.price) || 0,
          availability: payload.availability === 'Closed' ? 'Closed' : 'Available',
          status: payload.status === 'Published' ? 'Published' : 'Draft',
          featured: Boolean(payload.featured),
          description:
            String(payload.description || '').trim() ||
            'Original artwork created in the studio collection.',
          image_url: imageUrl,
          updated_by: user?.username || 'Admin',
          created_at: nowIso,
          updated_at: nowIso,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      const created = serializeSupabaseArtwork(data);
      setArtworks((prev) => [created, ...prev]);
      return created;
    }

    const { body, headers } = buildArtworkBody(payload, token);
    const res = await fetch('/api/artworks', {
      method: 'POST',
      headers,
      body,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to create artwork');
    }
    const created = await res.json();
    setArtworks((prev) => [created, ...prev]);
    return created;
  };

  const updateArtwork = async (id, payload) => {
    if (isSupabaseEnabled && supabase) {
      const existing = artworks.find((item) => item.id === id);
      const imageUrl = payload.imageFile
        ? await uploadImageToSupabase(payload.imageFile)
        : payload.image || existing?.image || DEFAULT_IMAGE;

      const { data, error } = await supabase
        .from('artworks')
        .update({
          title: String(payload.title).trim(),
          category: payload.category,
          price: Number(payload.price) || 0,
          availability: payload.availability === 'Closed' ? 'Closed' : 'Available',
          status: payload.status === 'Published' ? 'Published' : 'Draft',
          featured: Boolean(payload.featured),
          description:
            String(payload.description || '').trim() ||
            existing?.description ||
            'Original artwork created in the studio collection.',
          image_url: imageUrl,
          updated_by: user?.username || 'Admin',
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      const updated = serializeSupabaseArtwork(data);
      setArtworks((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return updated;
    }

    const { body, headers } = buildArtworkBody(payload, token);
    const res = await fetch(`/api/artworks/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers,
      body,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to update artwork');
    }
    const updated = await res.json();
    setArtworks((prev) => prev.map((item) => (item.id === id ? updated : item)));
    return updated;
  };

  const deleteArtwork = async (id) => {
    if (isSupabaseEnabled && supabase) {
      const target = artworks.find((item) => item.id === id);
      const { error } = await supabase.from('artworks').delete().eq('id', id);
      if (error) throw new Error(error.message);

      const marker = '/storage/v1/object/public/artworks/';
      if (target?.image && target.image.includes(marker)) {
        const storagePath = target.image.split(marker)[1];
        if (storagePath) {
          await supabase.storage.from('artworks').remove([storagePath]).catch(() => {});
        }
      }

      setArtworks((prev) => prev.filter((item) => item.id !== id));
      return;
    }

    const res = await fetch(`/api/artworks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to delete artwork');
    }
    setArtworks((prev) => prev.filter((item) => item.id !== id));
  };

  const updateContact = async (nextContact) => {
    if (isSupabaseEnabled && supabase) {
      const { data, error } = await supabase
        .from('contact_settings')
        .upsert({
          id: 1,
          whatsapp_number: nextContact.whatsappNumber ?? contact.whatsappNumber ?? '',
          instagram_url: nextContact.instagramUrl ?? contact.instagramUrl ?? '',
          instagram_handle: nextContact.instagramHandle ?? contact.instagramHandle ?? '@instagram',
          x_url: nextContact.xUrl ?? contact.xUrl ?? '',
          about_us: nextContact.aboutUs ?? contact.aboutUs ?? '',
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      const updated = serializeSupabaseContact(data);
      setContact(updated);
      return updated;
    }

    const res = await fetch('/api/contact', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(nextContact),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to update contact settings');
    }
    const updated = await res.json();
    setContact(updated);
    return updated;
  };

  return (
    <GalleryContext.Provider
      value={{
        artworks,
        contact,
        loading,
        apiError,
        refreshData,
        addArtwork,
        updateArtwork,
        deleteArtwork,
        updateContact,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery() {
  const ctx = useContext(GalleryContext);
  if (!ctx) {
    throw new Error('useGallery must be used within a GalleryProvider');
  }
  return ctx;
}
