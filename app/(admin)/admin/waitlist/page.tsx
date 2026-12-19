'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Copy, Download, MessageCircle, Search, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';

interface WaitlistLead {
  id: number;
  name: string;
  business_name: string;
  whatsapp: string;
  email: string;
  consent: boolean;
  consent_text: string;
  consent_at: string | null;
  source: string;
  utm_source?: string | null;
  status: 'New' | 'Contacted' | 'Converted' | string;
  created_at: string | null;
}

export default function AdminWaitlistPage() {
  const [leads, setLeads] = useState<WaitlistLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'New' | 'Contacted' | 'Converted'>('all');

  const fetchLeads = async (q = search, st = statusFilter) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('search', q.trim());
      if (st !== 'all') params.set('status', st);
      const res = await fetch(`/api/admin-proxy/waitlist?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch leads');
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load Early Access leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [statusFilter]);

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin-proxy/waitlist/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      toast.success('Status updated');
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const copyWhatsApp = (num: string) => {
    navigator.clipboard.writeText(num);
    toast.success(`Copied ${num}`);
  };

  const buildWhatsAppLink = (lead: WaitlistLead) => {
    const text = `Hi ${lead.name}, thank you for joining the GlowQR 1-Tap waitlist for ${lead.business_name}. When would be a good time to show you a quick demo?`;
    return `https://wa.me/91${lead.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Smartphone className="w-7 h-7 text-emerald-600" />
            Early Access
          </h1>
          <p className="text-slate-500 mt-1">GlowQR 1-Tap Early Access Program leads</p>
        </div>

        <a
          href="/api/admin-proxy/waitlist/export"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200 p-4 flex flex-col md:flex-row gap-3 justify-between">
          <div className="flex gap-2 overflow-x-auto">
            {(['all', 'New', 'Contacted', 'Converted'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-lg font-medium text-sm transition ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'all' ? 'All' : st}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchLeads(search, statusFilter);
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, business, phone..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition"
            >
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading Early Access leads...</div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No Early Access leads found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold">Lead</th>
                  <th className="p-4 font-semibold">WhatsApp & Email</th>
                  <th className="p-4 font-semibold">Consent Date</th>
                  <th className="p-4 font-semibold">Source</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 transition">
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{lead.name}</div>
                      <div className="text-xs text-slate-500">{lead.business_name}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 font-mono text-slate-900">
                        <span>+91 {lead.whatsapp}</span>
                        <button
                          onClick={() => copyWhatsApp(lead.whatsapp)}
                          title="Copy WhatsApp number"
                          className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{lead.email}</div>
                    </td>
                    <td className="p-4 text-xs text-slate-600">
                      {lead.consent_at ? format(new Date(lead.consent_at), 'dd MMM yyyy, HH:mm') : '-'}
                    </td>
                    <td className="p-4 text-xs">
                      <span className="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                        {lead.source || 'early-access'}
                      </span>
                      {lead.utm_source && (
                        <div className="text-[11px] text-slate-400 mt-0.5">utm: {lead.utm_source}</div>
                      )}
                    </td>
                    <td className="p-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-900"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Converted">Converted</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <a
                        href={buildWhatsAppLink(lead)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
