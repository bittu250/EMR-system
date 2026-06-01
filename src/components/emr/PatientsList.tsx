import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Users, Search, RefreshCw, User, Phone, Mail, MapPin } from 'lucide-react';

export default function PatientsList() {
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadPatients = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setPatients(data || []);
    } catch (err) {
      console.error('Error loading patients:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadPatients(); }, []);

  const filtered = patients.filter(p =>
    search === '' ||
    `${p.first_name} ${p.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    p.phone?.includes(search) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Patients</h1>
          <p className="text-slate-500 text-sm">{patients.length} registered patients</p>
        </div>
        <button
          onClick={loadPatients}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search patients by name, phone, or email..."
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <RefreshCw size={24} className="animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-slate-500 text-sm">Loading patients...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <Users size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No patients found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-lg transition-all group">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {p.first_name?.[0]}{p.last_name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-800">{p.first_name} {p.last_name}</h3>
                  <p className="text-xs text-slate-400">{p.age}y, {p.gender} {p.blood_type ? `| ${p.blood_type}` : ''}</p>
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                {p.phone && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone size={12} />
                    {p.phone}
                  </div>
                )}
                {p.email && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={12} />
                    {p.email}
                  </div>
                )}
                {p.address && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin size={12} />
                    <span className="truncate">{p.address}</span>
                  </div>
                )}
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  Registered: {new Date(p.created_at).toLocaleDateString()}
                </span>
                {p.insurance_provider && (
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                    {p.insurance_provider}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
