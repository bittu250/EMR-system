import React, { useState, useEffect } from 'react';
import { useEMR } from '@/contexts/EMRContext';
import { BarChart3, Save, Loader2, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import type { ComparisonScore } from '@/types/emr';

const SCORING_FIELDS = [
  { key: 'chief_complaint', label: 'Chief Complaint', category: 'History' },
  { key: 'hpi', label: 'History of Presenting Illness', category: 'History' },
  { key: 'past_medical_history', label: 'Past Medical History', category: 'History' },
  { key: 'drug_history', label: 'Drug History', category: 'History' },
  { key: 'allergies', label: 'Allergies', category: 'History' },
  { key: 'family_history', label: 'Family History', category: 'History' },
  { key: 'social_history', label: 'Social History', category: 'History' },
  { key: 'ros_general', label: 'ROS - General', category: 'Review of Systems' },
  { key: 'ros_cardiovascular', label: 'ROS - Cardiovascular', category: 'Review of Systems' },
  { key: 'ros_respiratory', label: 'ROS - Respiratory', category: 'Review of Systems' },
  { key: 'ros_gi', label: 'ROS - Gastrointestinal', category: 'Review of Systems' },
  { key: 'ros_neuro', label: 'ROS - Neurological', category: 'Review of Systems' },
  { key: 'soap_subjective', label: 'SOAP - Subjective', category: 'SOAP Notes' },
  { key: 'soap_objective', label: 'SOAP - Objective', category: 'SOAP Notes' },
  { key: 'soap_assessment', label: 'SOAP - Assessment', category: 'SOAP Notes' },
  { key: 'soap_plan', label: 'SOAP - Plan', category: 'SOAP Notes' },
  { key: 'vitals', label: 'Vital Signs', category: 'Clinical Data' },
  { key: 'diagnosis', label: 'Diagnosis', category: 'Clinical Data' },
];

function ScoreBar({ paper, digital, label }: { paper: number; digital: number; label: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 font-medium">{label}</span>
        <div className="flex gap-3">
          <span className="text-amber-600 font-semibold">P: {paper}</span>
          <span className="text-blue-600 font-semibold">D: {digital}</span>
        </div>
      </div>
      <div className="flex gap-1 h-3">
        <div className="flex-1 bg-slate-100 rounded-l-full overflow-hidden">
          <div
            className="h-full bg-amber-400 rounded-l-full transition-all duration-500"
            style={{ width: `${(paper / 2) * 100}%` }}
          />
        </div>
        <div className="flex-1 bg-slate-100 rounded-r-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-r-full transition-all duration-500"
            style={{ width: `${(digital / 2) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ComparisonModule() {
  const { comparisonScores, saveComparisonScore, loadComparisonScores } = useEMR();
  const [paperScores, setPaperScores] = useState<Record<string, number>>({});
  const [digitalScores, setDigitalScores] = useState<Record<string, number>>({});
  const [evaluatorName, setEvaluatorName] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    loadComparisonScores();
  }, [loadComparisonScores]);

  // Initialize scores
  useEffect(() => {
    const initial: Record<string, number> = {};
    SCORING_FIELDS.forEach(f => { initial[f.key] = 0; });
    if (Object.keys(paperScores).length === 0) setPaperScores(initial);
    if (Object.keys(digitalScores).length === 0) setDigitalScores(initial);
  }, []);

  const paperTotal = Object.values(paperScores).reduce((s, v) => s + v, 0);
  const digitalTotal = Object.values(digitalScores).reduce((s, v) => s + v, 0);
  const maxTotal = SCORING_FIELDS.length * 2;
  const paperPct = maxTotal > 0 ? Math.round((paperTotal / maxTotal) * 100) : 0;
  const digitalPct = maxTotal > 0 ? Math.round((digitalTotal / maxTotal) * 100) : 0;

  const handleSave = async () => {
    if (!evaluatorName.trim()) return;
    setIsSaving(true);
    const score: ComparisonScore = {
      paper_score: paperScores,
      digital_score: digitalScores,
      paper_total: paperPct,
      digital_total: digitalPct,
      notes,
      evaluator_name: evaluatorName,
    };
    const success = await saveComparisonScore(score);
    if (success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
    setIsSaving(false);
  };

  const categories = [...new Set(SCORING_FIELDS.map(f => f.category))];

  // Aggregate stats from saved comparisons
  const avgPaper = comparisonScores.length > 0
    ? Math.round(comparisonScores.reduce((s, c) => s + (c.paper_total || 0), 0) / comparisonScores.length)
    : 0;
  const avgDigital = comparisonScores.length > 0
    ? Math.round(comparisonScores.reduce((s, c) => s + (c.digital_total || 0), 0) / comparisonScores.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Paper vs Digital Comparison</h1>
          <p className="text-slate-500 text-sm">Score documentation completeness using the 0-2 scoring system</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          {showForm ? 'Hide Form' : 'New Evaluation'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide">Paper-Based Avg</p>
          <p className="text-3xl font-bold text-amber-700 mt-1">{avgPaper}%</p>
          <p className="text-xs text-amber-500 mt-1">{comparisonScores.length} evaluations</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Digital System Avg</p>
          <p className="text-3xl font-bold text-blue-700 mt-1">{avgDigital}%</p>
          <p className="text-xs text-blue-500 mt-1">{comparisonScores.length} evaluations</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Improvement</p>
          <p className="text-3xl font-bold text-emerald-700 mt-1">
            {avgDigital - avgPaper > 0 ? '+' : ''}{avgDigital - avgPaper}%
          </p>
          <p className="text-xs text-emerald-500 mt-1">Digital over paper</p>
        </div>
      </div>

      {/* Scoring Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-1">New Evaluation</h3>
          <p className="text-sm text-slate-500 mb-4">
            Score each field: <span className="font-semibold text-red-600">0</span> = Missing,{' '}
            <span className="font-semibold text-amber-600">1</span> = Partial,{' '}
            <span className="font-semibold text-emerald-600">2</span> = Complete
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Evaluator Name *</label>
              <input
                type="text"
                value={evaluatorName}
                onChange={e => setEvaluatorName(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="Dr. Smith"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Notes</label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="Optional notes"
              />
            </div>
          </div>

          {categories.map(cat => (
            <div key={cat} className="mb-5">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 pb-1 border-b border-slate-100">{cat}</h4>
              <div className="space-y-2">
                {SCORING_FIELDS.filter(f => f.category === cat).map(field => (
                  <div key={field.key} className="grid grid-cols-[1fr,auto,auto] gap-3 items-center">
                    <span className="text-sm text-slate-700">{field.label}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-amber-500 font-semibold w-8">Paper</span>
                      {[0, 1, 2].map(score => (
                        <button
                          key={`p-${score}`}
                          onClick={() => setPaperScores({ ...paperScores, [field.key]: score })}
                          className={`w-7 h-7 rounded-md text-xs font-bold transition-all ${
                            paperScores[field.key] === score
                              ? score === 0 ? 'bg-red-500 text-white' : score === 1 ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                              : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-blue-500 font-semibold w-8">Digital</span>
                      {[0, 1, 2].map(score => (
                        <button
                          key={`d-${score}`}
                          onClick={() => setDigitalScores({ ...digitalScores, [field.key]: score })}
                          className={`w-7 h-7 rounded-md text-xs font-bold transition-all ${
                            digitalScores[field.key] === score
                              ? score === 0 ? 'bg-red-500 text-white' : score === 1 ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                              : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Current totals */}
          <div className="bg-slate-50 rounded-xl p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500 font-medium">Paper Score</p>
                <p className="text-xl font-bold text-amber-600">{paperTotal}/{maxTotal} ({paperPct}%)</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Digital Score</p>
                <p className="text-xl font-bold text-blue-600">{digitalTotal}/{maxTotal} ({digitalPct}%)</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving || !evaluatorName.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : saved ? <CheckCircle2 size={16} /> : <Save size={16} />}
            {saved ? 'Saved!' : 'Save Evaluation'}
          </button>
        </div>
      )}

      {/* Previous evaluations */}
      {comparisonScores.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Previous Evaluations</h3>
          <div className="space-y-4">
            {comparisonScores.map((score, i) => (
              <div key={score.id || i} className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{score.evaluator_name}</p>
                    <p className="text-xs text-slate-400">{new Date(score.created_at!).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-right">
                      <p className="text-xs text-amber-500 font-medium">Paper</p>
                      <p className="text-lg font-bold text-amber-600">{Math.round(score.paper_total)}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-blue-500 font-medium">Digital</p>
                      <p className="text-lg font-bold text-blue-600">{Math.round(score.digital_total)}%</p>
                    </div>
                  </div>
                </div>
                {score.notes && <p className="text-xs text-slate-500 italic">{score.notes}</p>}

                {/* Visual comparison bars */}
                <div className="mt-3 space-y-1.5">
                  {SCORING_FIELDS.slice(0, 7).map(field => {
                    const ps = (score.paper_score as Record<string, number>)?.[field.key] || 0;
                    const ds = (score.digital_score as Record<string, number>)?.[field.key] || 0;
                    return <ScoreBar key={field.key} paper={ps} digital={ds} label={field.label} />;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
