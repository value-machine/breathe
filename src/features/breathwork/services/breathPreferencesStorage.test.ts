import { describe, expect, it } from "vitest";
import type { BreathPreferences } from "../types/breathwork.types";
import { audioSettingsForEffect } from "./breathCueService";
import {
  BREATH_PREFERENCES_STORAGE_KEY,
  loadBreathPreferences,
  parseBreathPreferences,
  saveBreathPreferences,
} from "./breathPreferencesStorage";

const PREFERENCES: BreathPreferences = {
  settings: { breathsBeforeHold: 5, inhaleExhaleSeconds: 6, holdTargetSeconds: 90, rounds: 4 },
  audio: audioSettingsForEffect("sleep", "speakers"),
  soundOn: false,
};

describe("breathPreferencesStorage", () => {
  it("should return the saved preferences when they were saved before", () => {
    saveBreathPreferences(PREFERENCES);

    expect(loadBreathPreferences()).toEqual(PREFERENCES);
  });

  it("should return null when nothing is stored", () => {
    expect(loadBreathPreferences()).toBeNull();
  });

  it("should return null when the stored text is not JSON", () => {
    expect(parseBreathPreferences("{not json")).toBeNull();
  });

  it("should return null when a stored setting is out of bounds", () => {
    const stored = { ...PREFERENCES, settings: { ...PREFERENCES.settings, rounds: 99 } };

    expect(parseBreathPreferences(JSON.stringify(stored))).toBeNull();
  });

  it("should return null when the stored audio mode is unknown", () => {
    const stored = { ...PREFERENCES, audio: { ...PREFERENCES.audio, mode: "surround" } };

    expect(parseBreathPreferences(JSON.stringify(stored))).toBeNull();
  });

  it("should store the preferences under the breathe key when saving", () => {
    saveBreathPreferences(PREFERENCES);

    expect(window.localStorage.getItem(BREATH_PREFERENCES_STORAGE_KEY)).toBe(
      JSON.stringify(PREFERENCES)
    );
  });
});
