// =============================================================================
// StrategyView — Strategy Dashboard Layout (Week 1 panels)
// =============================================================================
import LapTimeChart   from '../LapTimeChart.jsx'
import TireDegChart   from '../TireDegChart.jsx'
import StintComparison from '../StintComparison.jsx'
import PitWindow      from '../PitWindow.jsx'

export default function StrategyView() {
  return (
    <div className="flex flex-col gap-4">

      {/* Row 1: Lap Time Chart — full width */}
      <LapTimeChart />

      {/* Row 2: Tire Deg + Stint Comparison — 50/50 */}
      <div className="flex gap-4 flex-wrap">
        <div style={{ flex: '1 1 400px', minWidth: 0 }}>
          <TireDegChart />
        </div>
        <div style={{ flex: '1 1 400px', minWidth: 0 }}>
          <StintComparison />
        </div>
      </div>

      {/* Row 3: Pit Window — full width */}
      <PitWindow />

    </div>
  )
}
