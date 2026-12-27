import { useCallback, useMemo, useState } from "react";
import { BreathSessionScreen } from "@/features/breathwork/components/BreathSessionScreen/BreathSessionScreen";
import { BreathSettingsForm } from "@/features/breathwork/components/BreathSettingsForm/BreathSettingsForm";
import { useBreathAudio } from "@/features/breathwork/hooks/useBreathAudio";
import {
  BREATH_SETTINGS_BOUNDS,
  buildBreathPhases,
  DEFAULT_BREATH_SETTINGS,
  formatSessionLength,
  holdProgression,
  sessionSeconds,
  validateBreathSettings,
} from "@/features/breathwork/services/breathSessionService";
import {
  loadBreathPreferences,
  saveBreathPreferences,
} from "@/features/breathwork/services/breathPreferencesStorage";
import {
  audioSettingsForEffect,
  AUDIO_SETTINGS_BOUNDS,
  DEFAULT_AUDIO_SETTINGS,
  EFFECT_PRESETS,
  validateAudioSettings,
} from "@/features/breathwork/services/breathCueService";
import type {
  BreathAudioSettings,
  BreathPhase,
  BreathSettings,
} from "@/features/breathwork/types/breathwork.types";
import { appScrollContentClassName } from "@/shared/theme/appViewLayout";

/**
 * Breathwork timer: settings first, then a session, then back to settings.
 * The settings of the last session started on this device are restored on the next visit.
 */
export const BreathePage = () => {
  const [saved] = useState(loadBreathPreferences);
  const [settings, setSettings] = useState<BreathSettings>(
    saved?.settings ?? DEFAULT_BREATH_SETTINGS
  );
  const [audio, setAudio] = useState<BreathAudioSettings>(saved?.audio ?? DEFAULT_AUDIO_SETTINGS);
  const [soundOn, setSoundOn] = useState(saved?.soundOn ?? true);
  const [sessionPhases, setSessionPhases] = useState<BreathPhase[] | null>(null);
  const breathAudio = useBreathAudio();

  const validation = useMemo(() => validateBreathSettings(settings), [settings]);
  const summary = useMemo(
    () =>
      validation.ok
        ? {
            holdPlan: holdProgression(validation.value),
            sessionLength: formatSessionLength(sessionSeconds(buildBreathPhases(validation.value))),
          }
        : { holdPlan: null, sessionLength: null },
    [validation]
  );
  const error = validation.ok ? (soundOn ? validateAudioSettings(audio) : null) : validation.error;

  const handlePlay = useCallback(() => {
    if (!validation.ok || error) return;
    breathAudio.prepare(soundOn);
    saveBreathPreferences({ settings: validation.value, audio, soundOn });
    setSessionPhases(buildBreathPhases(validation.value));
  }, [validation, error, soundOn, audio, breathAudio]);

  const handleExit = useCallback(() => {
    breathAudio.stop();
    setSessionPhases(null);
  }, [breathAudio]);

  if (sessionPhases) {
    return (
      <div className={appScrollContentClassName}>
        <BreathSessionScreen
          phases={sessionPhases}
          audio={breathAudio}
          audioSettings={audio}
          onExit={handleExit}
        />
      </div>
    );
  }

  return (
    <div className={appScrollContentClassName}>
      <BreathSettingsForm
        settings={settings}
        bounds={BREATH_SETTINGS_BOUNDS}
        audio={audio}
        audioBounds={AUDIO_SETTINGS_BOUNDS}
        effectPresets={EFFECT_PRESETS}
        onPickEffect={(effect) => setAudio(audioSettingsForEffect(effect, audio.mode))}
        error={error}
        holdPlan={summary.holdPlan}
        sessionLength={summary.sessionLength}
        soundOn={soundOn}
        onSettingsChange={setSettings}
        onAudioChange={setAudio}
        onSoundToggle={() => setSoundOn((on) => !on)}
        onPlay={handlePlay}
      />
    </div>
  );
};
