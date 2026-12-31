import { useState } from 'react';
import { CloudLightning, Music, Volume2, VolumeX } from 'lucide-react';
import { wizardingAudio } from '@/src/lib/wizardingAudio';

interface AmbienceControlProps {
  onTriggerLightning: () => void;
}

export function AmbienceControl({ onTriggerLightning }: AmbienceControlProps) {
  const [musicOn, setMusicOn] = useState(false);
  const [thunderOn, setThunderOn] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const anyOn = musicOn || thunderOn;

  const handlePrimaryToggle = () => {
    if (!anyOn) {
      setMusicOn(true);
      setThunderOn(true);
      wizardingAudio.setMusicEnabled(true);
      wizardingAudio.setThunderEnabled(true);
      onTriggerLightning();
    } else {
      setMusicOn(false);
      setThunderOn(false);
      wizardingAudio.setMusicEnabled(false);
      wizardingAudio.setThunderEnabled(false);
    }
  };

  const toggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    wizardingAudio.setMusicEnabled(next);
  };

  const toggleThunder = () => {
    const next = !thunderOn;
    setThunderOn(next);
    wizardingAudio.setThunderEnabled(next);
    if (next) {
      onTriggerLightning();
    }
  };

  return (
    <div
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {expanded && (
        <div className="flex flex-col gap-1.5 border border-[#D4B06A]/35 bg-[#080C18]/88 p-2 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={toggleMusic}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors ${
              musicOn ? 'bg-[#D4B06A]/22 text-[#F4DFA8]' : 'text-[#A8AEC0] hover:text-[#F4F1EA]'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span>Celesta Theme · {musicOn ? 'On' : 'Off'}</span>
          </button>
          <button
            type="button"
            onClick={toggleThunder}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors ${
              thunderOn ? 'bg-[#8FA9EE]/22 text-[#DCE6FF]' : 'text-[#A8AEC0] hover:text-[#F4F1EA]'
            }`}
          >
            <CloudLightning className="h-3.5 w-3.5" />
            <span>Thunder Sky · {thunderOn ? 'On' : 'Off'}</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handlePrimaryToggle}
        onFocus={() => setExpanded(true)}
        aria-label={anyOn ? 'Mute castle music and thunder' : 'Play enchanted music and thunder'}
        className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2.5 font-display text-[11px] font-semibold tracking-[0.16em] uppercase shadow-xl backdrop-blur-md transition-colors ${
          anyOn
            ? 'border-[#D4B06A]/65 bg-[#12192E]/88 text-[#E6C782]'
            : 'border-[#D4B06A]/35 bg-[#080C18]/78 text-[#D8D6CF] hover:border-[#D4B06A] hover:text-[#E6C782]'
        }`}
      >
        {anyOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        <span>{anyOn ? 'Sound On' : 'Music & Thunder'}</span>
      </button>
    </div>
  );
}
