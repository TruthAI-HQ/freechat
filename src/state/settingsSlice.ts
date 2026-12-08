import type { AppSet, Settings, SettingsSlice } from './types'
import { DEFAULT_EFFORT } from '@/config'

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  uiStyle: 'web',
  // 界面默认英文（作者母语不是英文也没关系：英文是这份界面的默认门面）
  language: 'en',
  effort: DEFAULT_EFFORT,
  tools: true,
  fontSize: 'md',
  sendKey: 'enter',
  instructions: '',
  exportReasoning: false,
}

export const settingsSlice = (set: AppSet): SettingsSlice => ({
  settings: { ...DEFAULT_SETTINGS },

  updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

})