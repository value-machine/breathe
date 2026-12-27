import type {
  BreathAudioMode,
  BreathAudioSettings,
  BreathEffectId,
  BreathPreferences,
  BreathSettings,
} from "../types/breathwork.types";
import { validateAudioSettings } from "./breathCueService";
import { validateBreathSettings } from "./breathSessionService";

export const BREATH_PREFERENCES_STORAGE_KEY = "breathe-preferences";

const AUDIO_MODES: BreathAudioMode[] = ["headphones", "speakers"];
const EFFECT_IDS: BreathEffectId[] = ["calm", "focus", "sleep", "energize", "custom"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const readSettings = (value: unknown): BreathSettings | null => {
  if (!isRecord(value)) return null;
  const { breathsBeforeHold, inhaleExhaleSeconds, holdTargetSeconds, rounds } = value;
  const settings = { breathsBeforeHold, inhaleExhaleSeconds, holdTargetSeconds, rounds };
  if (!Object.values(settings).every((n) => typeof n === "number")) return null;
  const result = validateBreathSettings(settings as BreathSettings);
  return result.ok ? result.value : null;
};

const readAudio = (value: unknown): BreathAudioSettings | null => {
  if (!isRecord(value)) return null;
  const { mode, effect, carrierHz, beatLowHz, beatHighHz } = value;
  if (!AUDIO_MODES.includes(mode as BreathAudioMode)) return null;
  if (!EFFECT_IDS.includes(effect as BreathEffectId)) return null;
  if (![carrierHz, beatLowHz, beatHighHz].every((n) => typeof n === "number")) return null;
  const audio = { mode, effect, carrierHz, beatLowHz, beatHighHz } as BreathAudioSettings;
  return validateAudioSettings(audio) === null ? audio : null;
};

/**
 * Parses stored preferences. Anything missing, malformed or out of bounds (for example after
 * the bounds change in a later version) yields null, so the page falls back to its defaults.
 */
export const parseBreathPreferences = (raw: string | null): BreathPreferences | null => {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data) || typeof data.soundOn !== "boolean") return null;
  const settings = readSettings(data.settings);
  const audio = readAudio(data.audio);
  return settings && audio ? { settings, audio, soundOn: data.soundOn } : null;
};

/** Preferences saved on this device, or null when none are stored or storage is unavailable. */
export const loadBreathPreferences = (): BreathPreferences | null => {
  try {
    return parseBreathPreferences(window.localStorage.getItem(BREATH_PREFERENCES_STORAGE_KEY));
  } catch {
    return null;
  }
};

export const saveBreathPreferences = (preferences: BreathPreferences): void => {
  try {
    window.localStorage.setItem(BREATH_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Storage unavailable (private mode): the settings last for this visit only.
  }
};
