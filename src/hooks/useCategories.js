import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '../lib/axiosClient';
import { SYSTEM_CATEGORIES } from '../lib/utils';

const CATEGORIES_STORAGE_KEY = 'semicolon_custom_categories';

function readCachedCategories() {
  try {
    const custom = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (custom) {
      const parsed = JSON.parse(custom);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return SYSTEM_CATEGORIES;
}

function writeCachedCategories(categories) {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch {
    // ignore storage errors
  }
}

/**
 * Fetch categories from Supabase, caching the latest result for offline access.
 * Falls back to SYSTEM_CATEGORIES only if the table is empty or unreachable.
 */
export function useCommunityCategories() {
  return useQuery({
    queryKey: ['community_categories'],
    queryFn: async () => {
      try {
        const { data } = await axiosClient.get('/rest/v1/categories?select=*&order=name.asc');
        if (Array.isArray(data) && data.length > 0) {
          const names = data.map((c) => c.name);
          writeCachedCategories(names);
          return names;
        }
      } catch (err) {
        console.warn('Unable to load remote categories; using cached list:', err.message);
      }
      return readCachedCategories();
    },
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetch user topic/community requests from Supabase (no mock fallback data).
 */
export function useTopicRequests() {
  return useQuery({
    queryKey: ['topic_requests'],
    queryFn: async () => {
      const { data } = await axiosClient.get(
        '/rest/v1/topic_requests?select=*,profiles(username,email)&order=created_at.desc'
      );
      return Array.isArray(data) ? data : [];
    },
  });
}

/**
 * Categories & Topic Requests Mutations (URL-encoded & persisted to Supabase).
 */
export function useCategoryMutations() {
  const queryClient = useQueryClient();

  return {
    addCategory: useMutation({
      mutationFn: async (categoryName) => {
        const trimmed = categoryName.trim();
        if (!trimmed) throw new Error('Category name cannot be empty');

        await axiosClient.post('/rest/v1/categories', { name: trimmed });

        const current = readCachedCategories();
        if (!current.includes(trimmed)) {
          writeCachedCategories([...current, trimmed]);
        }
        return trimmed;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['community_categories'] });
      },
    }),

    updateCategory: useMutation({
      mutationFn: async ({ oldName, newName }) => {
        const trimmed = newName.trim();
        if (!trimmed) throw new Error('Category name cannot be empty');

        await axiosClient.patch(
          `/rest/v1/categories?name=eq.${encodeURIComponent(oldName)}`,
          { name: trimmed }
        );

        const current = readCachedCategories();
        writeCachedCategories(current.map((c) => (c === oldName ? trimmed : c)));
        return { oldName, newName: trimmed };
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['community_categories'] });
      },
    }),

    deleteCategory: useMutation({
      mutationFn: async (categoryName) => {
        await axiosClient.delete(
          `/rest/v1/categories?name=eq.${encodeURIComponent(categoryName)}`
        );

        const current = readCachedCategories();
        writeCachedCategories(current.filter((c) => c !== categoryName));
        return categoryName;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['community_categories'] });
      },
    }),

    submitTopicRequest: useMutation({
      mutationFn: async ({ topic_name, reason, purpose, user_id, username }) => {
        const payload = {
          topic_name: topic_name.trim(),
          reason: reason.trim(),
          purpose: purpose.trim(),
          user_id: user_id || null,
          username: username || 'User',
          status: 'pending',
        };

        const { data } = await axiosClient.post('/rest/v1/topic_requests', payload, {
          headers: { Prefer: 'return=representation' },
        });
        return data?.[0] || payload;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['topic_requests'] });
      },
    }),

    updateTopicRequestStatus: useMutation({
      mutationFn: async ({ id, status, note, user_id, topic_name }) => {
        // 1. Update topic request status in Supabase
        await axiosClient.patch(`/rest/v1/topic_requests?id=eq.${encodeURIComponent(id)}`, {
          status,
          admin_note: note || null,
        });

        // 2. If approved, persist the new category in Supabase (avoid duplicate errors)
        if (status === 'approved' && topic_name?.trim()) {
          const trimmedTopic = topic_name.trim();
          const { data: existing } = await axiosClient.get(
            `/rest/v1/categories?name=eq.${encodeURIComponent(trimmedTopic)}&select=id`
          );
          if (!existing || existing.length === 0) {
            await axiosClient.post('/rest/v1/categories', { name: trimmedTopic });
          }

          const current = readCachedCategories();
          if (!current.includes(trimmedTopic)) {
            writeCachedCategories([...current, trimmedTopic]);
          }
        }

        // 3. Notify requesting user
        if (user_id) {
          const defaultTitle =
            status === 'approved'
              ? `Community Request Approved: "${topic_name}"`
              : `Community Request Declined: "${topic_name}"`;

          const defaultMessage =
            note?.trim() ||
            (status === 'approved'
              ? `Great news! Your request to add the "${topic_name}" community topic has been approved and is now active.`
              : `Thank you for your suggestion. After review, the request for "${topic_name}" was not approved at this time.`);

          await axiosClient.post('/rest/v1/notifications', {
            user_id,
            type: 'system',
            title: defaultTitle,
            message: defaultMessage,
            link:
              status === 'approved'
                ? `/community?category=${encodeURIComponent(topic_name)}`
                : '/community',
            is_read: false,
          });
        }

        return { id, status };
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['topic_requests'] });
        queryClient.invalidateQueries({ queryKey: ['community_categories'] });
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
      },
    }),
  };
}
