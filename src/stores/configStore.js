import { defineStore } from 'pinia'

export const useConfigStore = defineStore('config', {
  // ============================================================
  // state
  // 날씨 단위 저장
  // 초기값: celsius
  // ============================================================
  state: () => ({
    unit: 'celsius',
  }),

  // ============================================================
  // getters
  // 현재 단위에 맞는 기호 반환
  // ============================================================
  getters: {
    unitSymbol: (state) => {
      return state.unit === 'celsius' ? '°C' : '°F'
    },

    unitName: (state) => {
      return state.unit === 'celsius' ? '섭씨' : '화씨'
    },
  },

  // ============================================================
  // actions
  // celsius ↔ fahrenheit 토글
  // ============================================================
  actions: {
    toggleUnit() {
      this.unit = this.unit === 'celsius' ? 'fahrenheit' : 'celsius'
    },
  },
})
