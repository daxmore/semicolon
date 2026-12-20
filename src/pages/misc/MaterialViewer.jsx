import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { axiosClient } from '../../lib/axiosClient';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getSafeUrl } from '../../lib/sanitize';
import { pdfService } from '../../services/pdfService';
import { shareService } from '../../services/shareService';
import { ArrowLeft, Download, Share2, ExternalLink, AlertCircle } from 'lucide-react';

export default function MaterialViewer() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const type = searchParams.get('type') || 'book'; // 'book' | 'paper'
  const { user, isPro } = useAuth();
  const { showToast } = useToast();

  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchByToken = async () => {
      if (!token) {
        setError('Missing resource token.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const endpoint = type === 'paper' ? 'papers' : 'books';
        const { data } = await axiosClient.get(
          `/rest/v1/${endpoint}?token=eq.${encodeURIComponent(token)}&select=*`,
          { headers: { Accept: 'application/vnd.pgrst.object+json' } }
        );

        setMaterial(data);

        if (user && data?.id) {
          await axiosClient.post('/rest/v1/user_history', {
            user_id: user.id,
            resource_type: type,
            resource_id: data.id,
          }).catch(() => {});
        }
      } catch (err) {
        console.error(err);
        setError('Invalid or expired resource token.');
      } finally {
        setLoading(false);
      }
    };

    fetchByToken();
  }, [token, type, user]);

  const safePath = getSafeUrl(material?.private_path, false);

  const handleSaveOffline = async () => {
    if (!isPro) {
      showToast('Offline downloads require Pro (currently in development).', 'info');
      return;
    }
    if (!safePath) {
      showToast('Invalid resource URL.', 'error');
      return;
    }
    try {
      setSaving(true);
      await pdfService.downloadPdf({
        url: safePath,
        title: material.title,
        id: material.id,
        type,
      });
      showToast('Saved for offline reading!');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to save file.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    try {
      await shareService.shareResource({
        title: material.title,
        type,
        id: material.id,
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-zinc-500">Loading secure material viewer...</p>
      </div>
    );
  }

  if (error || !material) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4 bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm mt-10">
        <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
        <h2 className="text-base font-bold text-zinc-900">Access Restricted</h2>
        <p className="text-xs text-zinc-500">{error || 'Resource not found.'}</p>
        <Link to="/books" className="inline-block text-xs font-semibold text-indigo-600">
          &larr; Back to Library
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={type === 'paper' ? '/papers' : '/books'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-indigo-600 transition min-h-[44px]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Library
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 min-h-[44px]"
          >
            <Share2 className="h-4 w-4" /> Share
          </button>
          <button
            onClick={handleSaveOffline}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-50 min-h-[44px]"
          >
            <Download className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Offline'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="border-b border-zinc-100 pb-4 space-y-2">
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full uppercase">
            {material.subject}
          </span>
          <h1 className="text-2xl font-bold font-heading text-zinc-900">{material.title}</h1>
          {material.author && (
            <p className="text-xs text-zinc-500 font-medium">By {material.author}</p>
          )}
        </div>

        {safePath ? (
          <div className="space-y-3">
            <div className="aspect-[4/3] w-full bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200 shadow-inner">
              <iframe
                src={safePath}
                title={material.title}
                sandbox="allow-scripts allow-same-origin allow-forms"
                className="w-full h-full border-0"
              />
            </div>
            <button
              onClick={() => pdfService.openPdf(safePath)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline min-h-[44px]"
            >
              <ExternalLink className="h-4 w-4" /> Open in external viewer
            </button>
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 text-center">
            This resource does not have a valid document URL.
          </div>
        )}
      </div>
    </div>
  );
}
