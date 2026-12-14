import React, { useState, useEffect } from 'react';
import { GIT, GitLaneAssignment } from '../types/swimControl';
import { calculateGitRanks, timeStringToMilliseconds, millisecondsToTimeString } from '../utils/swimMeetEngine';
import { 
  Mic, 
  Volume2, 
  VolumeX, 
  ChevronLeft, 
  ChevronRight, 
  Trophy, 
  Sparkles, 
  Users, 
  Timer, 
  CheckCircle2, 
  AlertCircle, 
  Layers,
  Play,
  RotateCcw,
  Zap,
  Sliders,
  Settings2,
  Headphones
} from 'lucide-react';

interface AnnouncerViewProps {
  gits: GIT[];
  onSaveOfficialTime?: (gitId: string, lane: number, time: string, isNS: boolean) => void;
  activeMeetGitId?: string;
}

export const AnnouncerView: React.FC<AnnouncerViewProps> = ({ gits, onSaveOfficialTime, activeMeetGitId }) => {
  const [currentGitIndex, setCurrentGitIndex] = useState(0);
  const [activeTabMode, setActiveTabMode] = useState<'bloques' | 'podio'>('bloques');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSuccessMsg, setSpeechSuccessMsg] = useState<string | null>(null);

  // Natural Human Speech Engine State
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [voiceRate, setVoiceRate] = useState<number>(0.92); // Sports announcer cadence
  const [voicePitch, setVoicePitch] = useState<number>(1.0); // Natural pitch
  const [showVoiceSettings, setShowVoiceSettings] = useState<boolean>(false);

  const activeMeetIdx = activeMeetGitId ? gits.findIndex((g) => g.id === activeMeetGitId) : -1;

  // Keep announcer automatically aligned whenever global activeMeetGitId advances
  useEffect(() => {
    if (activeMeetIdx >= 0) {
      setCurrentGitIndex(activeMeetIdx);
    }
  }, [activeMeetGitId, activeMeetIdx]);

  const safeIndex = Math.min(Math.max(0, currentGitIndex), Math.max(0, gits.length - 1));
  const activeGit = gits[safeIndex] || gits[0];
  const nextGit = gits[safeIndex + 1];

  // Load natural voices and listen for dynamic voice loading
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const updateVoiceList = () => {
      const allVoices = window.speechSynthesis.getVoices();
      if (!allVoices || allVoices.length === 0) return;

      // Filter Spanish voices first
      const spanish = allVoices.filter((v) => v.lang.toLowerCase().startsWith('es'));
      const voiceList = spanish.length > 0 ? spanish : allVoices;
      setVoices(voiceList);

      // Score voices to choose the most natural, human-sounding voice (avoiding robotic synth)
      setSelectedVoiceURI((prev) => {
        if (prev && voiceList.some((v) => v.voiceURI === prev)) return prev;

        const sorted = [...voiceList].sort((a, b) => {
          const score = (v: SpeechSynthesisVoice) => {
            let s = 0;
            const n = v.name.toLowerCase();
            // High priority to neural / natural / online voices
            if (n.includes('natural')) s += 80;
            if (n.includes('neural')) s += 80;
            if (n.includes('online')) s += 50;
            if (n.includes('google')) s += 45;
            // Prefer Mexican or Latin Spanish
            if (v.lang.toLowerCase().includes('mx') || n.includes('mexico')) s += 35;
            if (n.includes('jorge') || n.includes('paulina') || n.includes('monica') || n.includes('sabina') || n.includes('alonso')) s += 30;
            if (!v.localService) s += 25; // Remote natural voices
            return s;
          };
          return score(b) - score(a);
        });

        return sorted[0]?.voiceURI || voiceList[0]?.voiceURI || '';
      });
    };

    updateVoiceList();
    window.speechSynthesis.onvoiceschanged = updateVoiceList;

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Stop speech if GIT changes
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [currentGitIndex]);

  if (!activeGit) {
    return (
      <div className="text-center py-16 bg-slate-900 rounded-3xl border border-slate-800 text-slate-400">
        <Mic className="w-12 h-12 mx-auto text-purple-400 mb-3" />
        <p className="text-lg font-bold text-white">No hay GITs programados para la competencia.</p>
      </div>
    );
  }

  // Calculate ranks based on recorded official times
  const rankedLanes = calculateGitRanks(activeGit.lanes);

  // Separate swimmers who finished with official times vs NS or pending
  const finishedLanes = rankedLanes
    .filter((l) => l.rank !== null && l.officialTime && l.officialTime !== '00:00.00' && !l.isNS && l.attendance !== 'ns')
    .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));

  const pendingLanes = rankedLanes.filter((l) => (!l.officialTime || l.officialTime === '00:00.00') && !l.isNS && l.attendance !== 'ns');
  const nsLanes = rankedLanes.filter((l) => l.isNS || l.attendance === 'ns');

  const leaderTimeMs = finishedLanes.length > 0 ? timeStringToMilliseconds(finishedLanes[0].officialTime) : 0;

  // Auto-switch to Podium tab when at least 3 swimmers finished, but let user navigate freely
  const completedCount = finishedLanes.length;
  const totalInLanes = activeGit.lanes.length;
  const isAllFinished = totalInLanes > 0 && completedCount + nsLanes.length === totalInLanes;

  // Converts times like "00:32.45" to natural spoken Spanish "32 segundos con 45 centésimas"
  // to avoid mechanical robotic readouts ("cero cero dos puntos treinta...")
  const formatTimeForSpeech = (timeStr: string): string => {
    if (!timeStr || timeStr === '00:00.00' || timeStr === 'NS') return 'tiempo pendiente';
    const parts = timeStr.split(':');
    if (parts.length === 2) {
      const min = parseInt(parts[0], 10);
      const [secStr, hundredthsStr] = parts[1].split('.');
      const sec = parseInt(secStr, 10);
      const hundredths = parseInt(hundredthsStr || '0', 10);

      const chunks: string[] = [];
      if (min > 0) {
        chunks.push(`${min} ${min === 1 ? 'minuto' : 'minutos'}`);
      }
      if (sec > 0 || min === 0) {
        chunks.push(`${sec} segundos`);
      }
      if (hundredths > 0) {
        chunks.push(`con ${hundredths} centésimas`);
      }
      return chunks.join(', ');
    }
    return timeStr;
  };

  // Generate official order of arrival speech announcement text without medals
  const generatePodiumScript = () => {
    if (finishedLanes.length === 0) {
      return `Atención Centro Acuático. En espera de resultados oficiales para ${activeGit.gitName}, prueba de ${activeGit.styleName}, categoría ${activeGit.gender === 'mujer' ? 'Femenil' : activeGit.gender === 'hombre' ? 'Varonil' : 'Mixta'}, ${activeGit.ageRange}.`;
    }

    let script = `¡Atención Centro Acuático y público presente! Resultados oficiales y orden de llegada para ${activeGit.gitName}, prueba de ${activeGit.styleName}, rama ${activeGit.gender === 'mujer' ? 'Femenil' : activeGit.gender === 'hombre' ? 'Varonil' : 'Mixta'}. `;

    finishedLanes.forEach((l) => {
      const pos = l.rank === 1 ? 'Primer lugar' :
                  l.rank === 2 ? 'Segundo lugar' :
                  l.rank === 3 ? 'Tercer lugar' :
                  l.rank === 4 ? 'Cuarto lugar' :
                  l.rank === 5 ? 'Quinto lugar' :
                  l.rank === 6 ? 'Sexto lugar' : `${l.rank}º lugar`;
      const profNote = l.swimmerType === 'profesor' ? ', profesor competidor,' : '';
      script += `${pos}: carril ${l.lane}, ${l.swimmerName}${profNote}, tiempo oficial: ${formatTimeForSpeech(l.officialTime)}. `;
    });

    if (nsLanes.length > 0) {
      const nsText = nsLanes.map((l) => `carril ${l.lane}, ${l.swimmerName}`).join(', ');
      script += `No se presentaron a la salida: ${nsText}.`;
    }

    return script;
  };

  const generateBlocksScript = () => {
    let script = `Atención atletas y entrenadores. Llamado oficial a bloques de salida para ${activeGit.gitName}, prueba de ${activeGit.styleName}, rama ${activeGit.gender === 'mujer' ? 'Femenil' : activeGit.gender === 'hombre' ? 'Varonil' : 'Mixta'}, categoría ${activeGit.ageRange}. `;
    [1, 2, 3, 4, 5, 6].forEach((num) => {
      const lane = activeGit.lanes.find((l) => l.lane === num);
      if (lane) {
        const prof = lane.swimmerType === 'profesor' ? ', profesor,' : '';
        script += `Carril ${num}: ${lane.swimmerName}${prof}. `;
      } else {
        script += `Carril ${num}: desierto. `;
      }
    });
    return script;
  };

  // Text to Speech Synthesizer with Natural Human Voice Configuration
  const handleSpeakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Tu navegador no soporta síntesis de voz automática. Puedes leer el guión en voz alta.');
      return;
    }

    window.speechSynthesis.cancel();

    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-MX';
    utterance.rate = voiceRate; // Measured, natural sports announcer tempo
    utterance.pitch = voicePitch; // Natural human pitch

    // Apply the selected natural voice
    const currentVoices = window.speechSynthesis.getVoices();
    if (selectedVoiceURI) {
      const chosen = currentVoices.find((v) => v.voiceURI === selectedVoiceURI);
      if (chosen) utterance.voice = chosen;
    } else {
      const naturalVoice = currentVoices.find((v) => 
        /natural|neural|online|google|mx/i.test(v.name) || v.lang.toLowerCase().startsWith('es')
      );
      if (naturalVoice) utterance.voice = naturalVoice;
    }

    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeechSuccessMsg('Voceo finalizado con éxito.');
      setTimeout(() => setSpeechSuccessMsg(null), 3000);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleTestVoice = () => {
    handleSpeakText('Atención Centro Acuático: prueba de voz para la cabina de locución. Carril tres listo.');
  };

  const handleStopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Helper: Simulate Cronos for this GIT to demonstrate instant live connection
  const handleSimulateGitCronos = () => {
    if (!onSaveOfficialTime) return;

    activeGit.lanes.forEach((l) => {
      if (l.isNS || l.attendance === 'ns') return;
      // Convert entry time or generate a realistic time
      const entryMs = timeStringToMilliseconds(l.entryTime);
      const baseMs = entryMs !== Infinity && entryMs > 0 ? entryMs : 35000 + l.lane * 800;
      // Add small realistic fluctuation (-1.2s to +2.5s)
      const variance = Math.floor(Math.random() * 3200) - 1000;
      const finalMs = Math.max(18000, baseMs + variance);
      const formatted = millisecondsToTimeString(finalMs);
      onSaveOfficialTime(activeGit.id, l.lane, formatted, false);
    });

    setActiveTabMode('podio');
    setSpeechSuccessMsg('¡Tiempos oficiales de cronos simulados y podio 1º a 6º calculado en vivo!');
    setTimeout(() => setSpeechSuccessMsg(null), 4000);
  };

  // Helper: Reset Times for this GIT
  const handleResetGitCronos = () => {
    if (!onSaveOfficialTime) return;
    activeGit.lanes.forEach((l) => {
      onSaveOfficialTime(activeGit.id, l.lane, '', false);
    });
    setSpeechSuccessMsg('Tiempos reiniciados para este GIT.');
    setTimeout(() => setSpeechSuccessMsg(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card: Cabina de Locución */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 border-2 border-purple-800/60 rounded-3xl p-6 shadow-2xl text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-600/40 ring-4 ring-purple-500/20 shrink-0">
              <Mic className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-black text-2xl tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-sky-200 to-white">
                  CABINA DE LOCUCIÓN Y MICRÓFONO
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-purple-900 text-purple-200 border border-purple-700 uppercase tracking-wider">
                  Voceo Oficial FINA
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Llamado oficial a bloques de salida y orden de llegada en vivo con podio del <strong className="text-white">1º al 6º Lugar</strong> conectado en tiempo real con los cronometristas.
              </p>
            </div>
          </div>

          {/* Quick Heat Nav & GIT Picker */}
          <div className="flex flex-wrap items-center gap-2">
            {activeMeetIdx >= 0 && safeIndex !== activeMeetIdx && (
              <button
                type="button"
                onClick={() => setCurrentGitIndex(activeMeetIdx)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 font-black text-xs text-slate-950 shadow-sm transition cursor-pointer"
              >
                Ir a En Curso ({gits[activeMeetIdx]?.gitName})
              </button>
            )}

            <button
              onClick={() => setCurrentGitIndex(Math.max(0, safeIndex - 1))}
              disabled={safeIndex === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 font-bold text-xs text-slate-200 border border-slate-700 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>

            {/* Direct GIT Dropdown Selector */}
            <select
              value={safeIndex}
              onChange={(e) => setCurrentGitIndex(Number(e.target.value))}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-purple-600/50 text-cyan-300 font-mono font-bold text-xs focus:ring-2 focus:ring-purple-500 cursor-pointer"
            >
              {gits.map((g, idx) => (
                <option key={g.id} value={idx}>
                  {g.gitName}{g.id === activeMeetGitId ? ' ★ EN CURSO' : ''}: {g.styleName} ({g.gender.slice(0, 3)} - D{g.day})
                </option>
              ))}
            </select>

            <button
              onClick={() => setCurrentGitIndex(Math.min(gits.length - 1, safeIndex + 1))}
              disabled={safeIndex >= gits.length - 1}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-30 font-bold text-xs text-white shadow-lg shadow-purple-600/30 transition cursor-pointer"
            >
              Siguiente <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Status Sub-Bar */}
        <div className="mt-5 pt-4 border-t border-purple-800/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-bold text-slate-300">
              <Layers className="w-4 h-4 text-purple-400" />
              {activeGit.gitName} de {gits.length} (Día {activeGit.day})
            </span>
            <span className="text-slate-300">Prueba: <strong className="text-white">{activeGit.styleName}</strong></span>
            {activeGit.sequenceStep && (
              <>
                <span className="text-slate-600">•</span>
                <span className="px-2 py-0.5 rounded bg-purple-900/70 border border-purple-600 text-purple-200 text-[10px] font-bold">
                  {activeGit.sequenceStep}
                </span>
              </>
            )}
            <span className="text-slate-600">•</span>
            <span className="text-slate-300">Rama: <strong className="text-cyan-400 uppercase">{activeGit.gender}</strong></span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-300">Categoría: <strong className="text-cyan-400">{activeGit.categoryName || activeGit.ageRange}</strong></span>
          </div>

          {/* Connected Cronos Status Pill */}
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              isAllFinished
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700 shadow-md shadow-emerald-900/30'
                : completedCount > 0
                ? 'bg-cyan-950 text-cyan-300 border-cyan-700 animate-pulse'
                : 'bg-amber-950/70 text-amber-300 border-amber-800'
            }`}>
              <Timer className="w-3.5 h-3.5" />
              {isAllFinished ? (
                <>✓ Llegadas Completas ({completedCount}/6 Tiempos)</>
              ) : completedCount > 0 ? (
                <>● Llegada en Vivo: {completedCount}/{totalInLanes} Cronos Listos</>
              ) : (
                <>En Espera de Tiempos de Cronometristas</>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Mode Navigation Tabs: 1. Llamado a Bloques (Salida) vs 2. Orden de Llegada (1º al 6º) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTabMode('bloques')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
              activeTabMode === 'bloques'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 ring-2 ring-purple-400'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>1. Llamado a Bloques de Salida (Carriles 1 a 6)</span>
          </button>

          <button
            onClick={() => setActiveTabMode('podio')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer relative ${
              activeTabMode === 'podio'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-300'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>2. Orden Oficial de Llegada (1º al 6º Lugar)</span>
            {completedCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-emerald-500 text-slate-950">
                {completedCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick Simulator Tools for Live Testing */}
        {onSaveOfficialTime && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleSimulateGitCronos}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 hover:text-white border border-emerald-700/80 text-xs font-bold transition cursor-pointer"
              title="Simula la llegada de cronos 1-6 para probar el podio instantáneamente"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Simular Tiempos Cronos (1-6)</span>
            </button>

            {completedCount > 0 && (
              <button
                onClick={handleResetGitCronos}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs transition cursor-pointer"
                title="Reiniciar tiempos de este GIT"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {speechSuccessMsg && (
        <div className="p-3 bg-emerald-950 border border-emerald-600 text-emerald-200 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{speechSuccessMsg}</span>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 1: LLAMADO A BLOQUES DE SALIDA (PRESENTACIÓN CARRILES 1 A 6)    */}
      {/* =================================================================== */}
      {activeTabMode === 'bloques' && (
        <div className="space-y-6">
          {/* Announcer Script Box */}
          <div className="bg-slate-900 border border-purple-500/40 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-purple-400" />
                Guión para Anunciar Salida al Micrófono:
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSpeakText(generateBlocksScript())}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    isSpeaking
                      ? 'bg-amber-500 text-slate-950 animate-pulse'
                      : 'bg-purple-600 hover:bg-purple-500 text-white shadow-md'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isSpeaking ? 'Voceando en Vivo...' : '🔊 Vocear Salida por Altavoces'}</span>
                </button>
                {isSpeaking && (
                  <button
                    onClick={handleStopSpeech}
                    className="p-1.5 bg-rose-900 hover:bg-rose-800 text-white rounded-lg text-xs cursor-pointer"
                    title="Detener audio"
                  >
                    <VolumeX className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans bg-slate-950/80 p-4 rounded-xl border border-slate-800">
              "{generateBlocksScript()}"
            </p>
          </div>

          {/* 6 Large Lane Cards for Calling Swimmers */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((laneNum) => {
              const lane = activeGit.lanes.find((l) => l.lane === laneNum);
              const isProf = lane?.swimmerType === 'profesor';
              const hasOfficialTime = Boolean(lane?.officialTime && lane.officialTime !== '00:00.00');

              return (
                <div
                  key={laneNum}
                  className={`rounded-2xl p-5 border-2 transition relative overflow-hidden ${
                    lane
                      ? isProf
                        ? 'bg-[#1e3a8a]/40 border-blue-500 shadow-xl ring-2 ring-blue-500/30'
                        : laneNum === 3 || laneNum === 4
                        ? 'bg-slate-900 border-cyan-500/80 shadow-lg'
                        : 'bg-slate-900 border-slate-700 shadow-md'
                      : 'bg-slate-950/50 border-slate-800/80 border-dashed text-slate-600'
                  }`}
                >
                  {/* Top Bar inside Card */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-3 py-1 rounded-lg font-mono font-black text-xs ${
                      lane
                        ? laneNum === 3 || laneNum === 4
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-700 text-slate-200'
                        : 'bg-slate-900 text-slate-600'
                    }`}>
                      CARRIL {laneNum} {laneNum === 3 || laneNum === 4 ? '★ Líder' : ''}
                    </span>

                    {/* Professor badge in strong dark blue as strictly required */}
                    {isProf && (
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-black bg-blue-900 text-blue-100 border border-blue-400 shadow">
                        PROFESOR
                      </span>
                    )}

                    {lane && !isProf && (
                      <span className="text-[10px] text-slate-400 uppercase font-bold">
                        Competidor
                      </span>
                    )}
                  </div>

                  {lane ? (
                    <div className="space-y-3">
                      <div>
                        <p className={`font-black text-lg sm:text-xl leading-tight ${isProf ? 'text-blue-100' : 'text-white'}`}>
                          {lane.swimmerName}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {lane.age} años • {lane.gender === 'mujer' ? 'Femenil' : 'Varonil'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                        <span className="text-slate-400">Inscripción:</span>
                        <span className="font-mono text-cyan-400 font-black text-sm">{lane.entryTime}</span>
                      </div>

                      {/* Live Official Time Badge from Cronos */}
                      <div className="pt-1">
                        {lane.isNS || lane.attendance === 'ns' ? (
                          <div className="p-2 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-bold flex items-center justify-between">
                            <span>No se presentó</span>
                            <span className="px-2 py-0.5 rounded bg-rose-900 font-mono text-[10px]">NS</span>
                          </div>
                        ) : hasOfficialTime ? (
                          <div className="p-2.5 rounded-xl bg-emerald-950/90 border border-emerald-600 text-emerald-200 text-xs font-bold flex items-center justify-between shadow-md shadow-emerald-950/50">
                            <span className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              Oficial Crono {laneNum}:
                            </span>
                            <span className="font-mono text-base font-black text-emerald-300">{lane.officialTime}</span>
                          </div>
                        ) : (
                          <div className="p-2 rounded-xl bg-slate-950/60 border border-amber-900/40 text-amber-300 text-xs flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                              Crono {laneNum}:
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">Esperando...</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-600 font-mono">
                      Carril Desierto / Sin competidor
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: ORDEN OFICIAL DE LLEGADA (1º AL 6º LUGAR)                    */}
      {/* =================================================================== */}
      {activeTabMode === 'podio' && (
        <div className="space-y-6">
          {/* Announcer Script Box for Official Arrival Announcement */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border-2 border-cyan-500/50 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-cyan-400" />
                Guión Oficial para Vocear Llegadas del 1º al 6º:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowVoiceSettings(!showVoiceSettings)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    showVoiceSettings
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-600'
                      : 'bg-slate-800 text-slate-300 hover:text-white border-slate-700'
                  }`}
                  title="Ajustar voz natural y velocidad de lectura"
                >
                  <Settings2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Voz del Locutor</span>
                </button>

                <button
                  onClick={handleTestVoice}
                  disabled={isSpeaking}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition cursor-pointer"
                  title="Escuchar una muestra de audio con la voz natural seleccionada"
                >
                  <Headphones className="w-3.5 h-3.5 text-sky-400" />
                  <span>Probar Voz</span>
                </button>

                <button
                  onClick={() => handleSpeakText(generatePodiumScript())}
                  disabled={finishedLanes.length === 0}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer shadow-md ${
                    finishedLanes.length === 0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : isSpeaking
                      ? 'bg-amber-400 text-slate-950 animate-pulse'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 active:scale-95 shadow-cyan-500/20'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isSpeaking ? 'Voceando Resultados...' : '🔊 Vocear Llegadas 1º al 6º por Altavoces'}</span>
                </button>

                {isSpeaking && (
                  <button
                    onClick={handleStopSpeech}
                    className="p-2 bg-rose-900 hover:bg-rose-800 text-white rounded-xl text-xs cursor-pointer"
                    title="Detener audio"
                  >
                    <VolumeX className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Optional Natural Voice Customizer Dropdown / Toolbar */}
            {showVoiceSettings && (
              <div className="bg-slate-950 p-4 rounded-xl border border-cyan-800/60 space-y-3 animate-fade-in text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    Configuración de Voz Natural del Sistema
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Sintetizador no robotizado (español fluido)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 font-semibold block mb-1">
                      Voz de Locutor Disponible:
                    </label>
                    <select
                      value={selectedVoiceURI}
                      onChange={(e) => setSelectedVoiceURI(e.target.value)}
                      className="w-full bg-slate-900 text-slate-100 border border-slate-700 rounded-lg p-2 text-xs focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    >
                      {voices.map((v) => {
                        const isNatural = /natural|neural|online|google|mx|jorge|paulina/i.test(v.name);
                        return (
                          <option key={v.voiceURI} value={v.voiceURI}>
                            {isNatural ? '✨ ' : ''}{v.name} ({v.lang})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] text-slate-400 font-semibold">
                        Cadencia / Velocidad:
                      </label>
                      <span className="font-mono text-cyan-400 text-xs font-bold">
                        {voiceRate.toFixed(2)}x {voiceRate < 0.95 ? '(Pausado / Claro)' : '(Estándar)'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.75"
                      max="1.15"
                      step="0.05"
                      value={voiceRate}
                      onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans bg-slate-950 p-4 rounded-xl border border-slate-800">
              "{generatePodiumScript()}"
            </p>
          </div>

          {/* Official Arrival Positions: 1er, 2do, 3er, 4to, 5to, 6to Lugar */}
          {finishedLanes.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Timer className="w-5 h-5 text-cyan-400" />
                  Tabla Oficial de Llegada • {activeGit.gitName} ({activeGit.styleName})
                </h3>
                <span className="text-xs font-mono font-bold text-cyan-400">
                  {completedCount} de {totalInLanes} tiempos oficiales registrados
                </span>
              </div>

              {/* Top 3 Arrival Positions (Clean, athletic cards without medals) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1st Place */}
                {finishedLanes[0] && (
                  <div className="rounded-3xl p-6 bg-gradient-to-b from-cyan-950/70 via-slate-900 to-slate-900 border-2 border-cyan-400 shadow-2xl relative overflow-hidden order-1 md:order-2 md:-translate-y-2">
                    <div className="absolute top-0 right-0 bg-gradient-to-l from-cyan-400 to-emerald-400 text-slate-950 px-4 py-1 rounded-bl-xl font-black text-xs uppercase tracking-wider flex items-center gap-1 shadow">
                      <span>1º LUGAR</span>
                    </div>

                    <div className="pt-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 font-black font-mono text-sm">
                          CARRIL {finishedLanes[0].lane}
                        </span>
                        {finishedLanes[0].swimmerType === 'profesor' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-900 text-blue-100 border border-blue-400">
                            PROFESOR
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-xl font-black text-white leading-tight">
                          {finishedLanes[0].swimmerName}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {finishedLanes[0].age} años • {finishedLanes[0].gender === 'mujer' ? 'Femenil' : 'Varonil'}
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-2xl border border-cyan-500/40 flex items-center justify-between">
                        <span className="text-xs text-cyan-300 font-bold uppercase">Tiempo Oficial:</span>
                        <span className="font-mono text-2xl font-black text-cyan-300">
                          {finishedLanes[0].officialTime}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2nd Place */}
                {finishedLanes[1] && (
                  <div className="rounded-3xl p-6 bg-gradient-to-b from-slate-800/60 via-slate-900 to-slate-900 border-2 border-slate-400 shadow-xl relative overflow-hidden order-2 md:order-1">
                    <div className="absolute top-0 right-0 bg-slate-300 text-slate-950 px-3.5 py-1 rounded-bl-xl font-black text-xs uppercase tracking-wider flex items-center gap-1 shadow">
                      <span>2º LUGAR</span>
                    </div>

                    <div className="pt-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-300 text-slate-950 font-black font-mono text-sm">
                          CARRIL {finishedLanes[1].lane}
                        </span>
                        {finishedLanes[1].swimmerType === 'profesor' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-900 text-blue-100 border border-blue-400">
                            PROFESOR
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-lg font-black text-white leading-tight">
                          {finishedLanes[1].swimmerName}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {finishedLanes[1].age} años • {finishedLanes[1].gender === 'mujer' ? 'Femenil' : 'Varonil'}
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-2xl border border-slate-700 flex items-center justify-between">
                        <div>
                          <span className="text-xs text-slate-300 font-bold block">Tiempo Oficial:</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            +{millisecondsToTimeString(timeStringToMilliseconds(finishedLanes[1].officialTime) - leaderTimeMs)}
                          </span>
                        </div>
                        <span className="font-mono text-xl font-black text-slate-200">
                          {finishedLanes[1].officialTime}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {finishedLanes[2] && (
                  <div className="rounded-3xl p-6 bg-gradient-to-b from-blue-950/40 via-slate-900 to-slate-900 border-2 border-blue-500/60 shadow-xl relative overflow-hidden order-3">
                    <div className="absolute top-0 right-0 bg-blue-600 text-white px-3.5 py-1 rounded-bl-xl font-black text-xs uppercase tracking-wider flex items-center gap-1 shadow">
                      <span>3º LUGAR</span>
                    </div>

                    <div className="pt-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-black font-mono text-sm">
                          CARRIL {finishedLanes[2].lane}
                        </span>
                        {finishedLanes[2].swimmerType === 'profesor' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-900 text-blue-100 border border-blue-400">
                            PROFESOR
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-lg font-black text-white leading-tight">
                          {finishedLanes[2].swimmerName}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {finishedLanes[2].age} años • {finishedLanes[2].gender === 'mujer' ? 'Femenil' : 'Varonil'}
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-2xl border border-blue-500/40 flex items-center justify-between">
                        <div>
                          <span className="text-xs text-blue-300 font-bold block">Tiempo Oficial:</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            +{millisecondsToTimeString(timeStringToMilliseconds(finishedLanes[2].officialTime) - leaderTimeMs)}
                          </span>
                        </div>
                        <span className="font-mono text-xl font-black text-blue-200">
                          {finishedLanes[2].officialTime}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Places 4th, 5th, 6th List */}
              {finishedLanes.slice(3).length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2">
                    Posiciones 4º, 5º y 6º Lugar:
                  </h4>
                  <div className="space-y-2">
                    {finishedLanes.slice(3).map((l, i) => {
                      const posNumber = i + 4;
                      const diffMs = timeStringToMilliseconds(l.officialTime) - leaderTimeMs;
                      const isProf = l.swimmerType === 'profesor';

                      return (
                        <div
                          key={l.swimmerId}
                          className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                            isProf
                              ? 'bg-blue-950/40 border-blue-700/60'
                              : 'bg-slate-950/80 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 font-black text-xs font-mono flex items-center justify-center">
                              {posNumber}º
                            </span>
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono">
                              Carril {l.lane}
                            </span>
                            <div>
                              <p className={`font-bold text-sm ${isProf ? 'text-blue-100' : 'text-white'}`}>
                                {l.swimmerName}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {l.age} años • {l.gender} {isProf && '• Profesor Oficial'}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="font-mono text-base font-black text-white block">
                              {l.officialTime}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              +{millisecondsToTimeString(diffMs)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
              <Timer className="w-12 h-12 mx-auto text-amber-400 animate-pulse" />
              <div>
                <h3 className="text-lg font-bold text-white">En espera de captura de tiempos por los cronometristas</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  En cuanto los jueces de carril (crono1 a crono6) capturen los tiempos en sus cronómetros oficiales, aquí aparecerán automáticamente las posiciones del 1º al 6º lugar en tiempo real.
                </p>
              </div>
              {onSaveOfficialTime && (
                <button
                  onClick={handleSimulateGitCronos}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg transition cursor-pointer"
                >
                  ⚡ Simular Llegada de Carriles 1 a 6 Ahora
                </button>
              )}
            </div>
          )}

          {/* Swimmers who did not show up (NS) */}
          {nsLanes.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-900/60 text-xs">
              <span className="font-bold text-rose-300 uppercase tracking-wider block mb-2">
                ⚠️ Nadadores No Presentados (NS) en este GIT:
              </span>
              <div className="flex flex-wrap gap-2">
                {nsLanes.map((l) => (
                  <span
                    key={l.swimmerId}
                    className="px-3 py-1 rounded-lg bg-rose-950 border border-rose-800 text-rose-200 font-medium"
                  >
                    Carril {l.lane}: {l.swimmerName} (NS)
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Next GIT preview bar */}
      {nextGit && (
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-lg bg-purple-950 text-purple-300 font-mono font-bold text-xs border border-purple-800">
              A CONTINUACIÓN
            </span>
            <span className="font-bold text-white">
              {nextGit.gitName}: {nextGit.styleName} ({nextGit.gender.toUpperCase()} • {nextGit.ageRange})
            </span>
          </div>
          <button
            onClick={() => setCurrentGitIndex(currentGitIndex + 1)}
            className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
          >
            Cargar Siguiente GIT <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
