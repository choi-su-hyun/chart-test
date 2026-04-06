"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Figure, PlotParams } from "react-plotly.js";

/** `Plotly.Data` — 맥락적 타입으로 리터럴(`type: "scatter"` 등)이 유지되도록 변수에 붙입니다. */
type PlotDatum = Figure["data"][number];

type PlotHoverEvent = Parameters<NonNullable<PlotParams["onHover"]>>[0];

/** `data` 배열에서 산점도 트레이스 인덱스 — 커스텀 툴팁은 이 트레이스에만 표시 */
const SCATTER_CURVE_INDEX = 2;

/** `onHover`에서 채워 React 오버레이에 넘깁니다. 필드를 추가하면 JSX에서 그대로 커스텀할 수 있습니다. */
type CustomTooltipState = {
  x: number | string;
  y: number | string;
  clientX: number;
  clientY: number;
  /** `scatterPoints.customdata`와 동일 */
  customdata?: unknown;
};

const Plot = dynamic(() => import("react-plotly.js"), {
    ssr: false,
   
  });

export default function VirusChart() {
  const x = [50, 55, 60, 65, 70];
  const y = [2.1, 2.3, 2.6, 2.8, 3.0];

  // regression line
  const yPred = [2.2, 2.3, 2.4, 2.5, 2.6];

  // confidence band
  const upper = [3.5, 3.4, 3.3, 3.4, 3.5];
  const lower = [1.0, 1.2, 1.4, 1.5, 1.6];

  // scatter color value
  const colorValue = [2, 4, 6, 8, 10];

  const confidenceBand: PlotDatum = {
    type: "scatter",
    x: [...x, ...x.slice().reverse()],
    y: [...upper, ...lower.slice().reverse()],
    fill: "toself",
    fillcolor: "rgba(180,180,180,0.5)",
    line: { color: "transparent" },
    hoverinfo: "skip",
    showlegend: false,
  };

  const regressionLine: PlotDatum = {
    type: "scatter",
    mode: "lines",
    x: x,
    y: yPred,
    line: {
      color: "royalblue",
      width: 3
    },
    name: "Regression",
    showlegend: false,
    hoverinfo: "skip",
  };

  const scatterPoints: PlotDatum = {
    type: "scatter",
    mode: "markers",
    x: x,
    y: y,
    marker: {
      size: 8,
      color: colorValue,
      colorscale: "Inferno",
      showscale: true,
      colorbar: {
        title: { text: "Value" },
      },
    },
    customdata: ["A", "B", "C", "D", "E"],
    // 기본 Plotly 툴팁은 끄고, 아래 React 오버레이에서 동일 내용을 자유롭게 꾸밉니다.
    hoverinfo: "skip",
    name: "Data",
    showlegend: false,
  };

  const [tooltip, setTooltip] = useState<CustomTooltipState | null>(null);

  const handleHover = (e: PlotHoverEvent) => {
    const p = e.points[0];
    if (!p || p.curveNumber !== SCATTER_CURVE_INDEX) {
      setTooltip(null);
      return;
    }
    setTooltip({
      x: p.x as number | string,
      y: p.y as number | string,
      clientX: e.event.clientX,
      clientY: e.event.clientY,
      customdata: p.customdata,
    });
  };

  const handleUnhover = () => {
    setTooltip(null);
  };

  return (
    <>
    <Plot
      data={[confidenceBand, regressionLine, scatterPoints]}
      layout={{
        width: 800,
        height: 450,
        xaxis: {
          title: { text: "체중" },
          showgrid: false,      // grid 제거
          zeroline: false,
          showline: true,       // 축 라인 표시
          linecolor: "black",   // 검정선
          linewidth: 2 
          
        },
        yaxis: {
          title: { text: "바이러스 수치" },
          showgrid: false,
          zeroline: false,
          showline: true,
          linecolor: "black",
          linewidth: 2
    
        },
        hovermode: "closest",
        
      }}
      onHover={handleHover}
      onUnhover={handleUnhover}
    />
    {tooltip && (
        <div
          style={{
            position: "fixed",
            left: tooltip.clientX + 10,
            top: tooltip.clientY + 10,
            pointerEvents: "none",
            zIndex: 10,
          }}
          className="bg-white shadow-lg rounded-lg p-3"
        >
          <div className="text-sm">체중: {tooltip.x}</div>
          <div className="font-bold">바이러스 수치: {tooltip.y}</div>
          {tooltip.customdata != null && (
            <div className="text-sm text-neutral-600">
              설명: {String(tooltip.customdata)}
            </div>
          )}
        </div>
      )}
    </>
  );
}
