import { defineStore } from 'pinia'
interface PlotInfo {
  categoryId: string
  type: string
  imagine: string
  prompt: string
}

export const usePlotStore = defineStore('plot', {
  state: () => ({
    plotInfo: {},
    plotFiles: []
  }),
  actions: {
    setPlotStyleInfo(plotInfo: PlotInfo) {
      this.plotInfo = plotInfo
    },
    // 设置单个文件
    setPlotFile(file: File) {
      this.plotFiles = [file]
    },
    clear() {
      this.plotFiles = []
      this.plotInfo = {}
    }
  }
})
