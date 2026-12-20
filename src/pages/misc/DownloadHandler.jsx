import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { axiosClient } from '../../lib/axiosClient';
import { useAuth } from '../../contexts/AuthContext';
import { getSafeUrl } from '../../lib/sanitize';
import { pdfService } from '../../services/pdfService';
import { CheckCircle2, AlertCircle, ArrowLeft, ExternalLink } from 'lucide-react';

export default function DownloadHandler() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const type = searchParams.get('type') || 'book';
  const { user, isPro } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [material, setMaterial] = useState(null);
  const [savedEntry, setSavedEntry] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleDownloadAuth = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      if (!isPro) {
        navigate('/pricing');
        return;
      }

      if (!token) {
        setError('Missing download token.');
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

        const safeUrl = getSafeUrl(data?.private_path, false);
        if (!safeUrl) {
          throw new Error('Invalid or unsafe document download URL.');
        }

        setMaterial(data);

        await axiosClient
          .post('/rest/v1/downloads', {
            user_id: user.id,
            resource_type: type,
            resource_id: data.id,
          })
          .catch(() => {});

        const entry = await pdfService.downloadPdf({
          url: safeUrl,
          title: data.title,
          id: data.id,
          type,
        });
        setSavedEntry(entry);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Failed to authorize secure download.');
      } finally {
        setLoading(false);
      }
    };

    handleDownloadAuth();
  }, [token, type, user, isPro, navigate]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-zinc-500 font-semibold">Downloading PDF securely...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4 bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm mt-10">
        <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
        <h2 className="text-base font-bold text-zinc-900">Download Failed</h2>
        <p className="text-xs text-zinc-500">{error}</p>
        <Link to="/books" className="inline-block text-xs font-semibold text-indigo-600">
          &larr; Back to Library
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
      <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto border border-emerald-200">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-zinc-900">Download Complete</h1>
        <p className="text-xs text-zinc-500">
          <strong className="text-zinc-800">{material?.title}</strong> is ready to read.
        </p>
      </div>
      {savedEntry?.uri && (
        <button
          onClick={() => pdfService.openPdf(savedEntry.uri)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold min-h-[44px]"
        >
          <ExternalLink className="h-4 w-4" /> Open PDF
        </button>
      )}
      <div className="pt-2">
        <Link
          to={type === 'paper' ? '/papers' : '/books'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline min-h-[44px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Library
        </Link>
      </div>
    </div>
  );
}
