"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[400px] w-[500px] items-center justify-center text-neutral-500">
      Loading chart…
    </div>
  ),
});

const ChartPage = () => {
    const chart = useMemo(() => {
        return (
            <Plot
              data={[
                {
                  name: 'Line 1',
                  x: [1, 2, 3],
                  y: [2, 6, 3],
                  type: "scatter",
                  mode: "lines+markers",
                  error_y: {
                    type: 'data',
                    array: [1, 2, 3],
                    visible: true
                  },
                  marker: { color: "red" },
                },
                {
                  name: 'Line 2',
                  x: [1, 3, 5],
                  y: [2, 4, 6],
                  type: "scatter",
                  mode: "lines",
                  line: {
                    dash: 'dashdot',
                    width: 4
                  },
                  error_y: {
                    type: 'data',
                    array: [1, 2, 3],
                    visible: true
                  },
                  marker: { color: "blue" },
                },
                
              ]}
              layout={{
                width: 500,
                height: 400,
                title: { text: "Sample Chart" },
                xaxis: {
                    rangeslider: {range: [1, 2]},
                }
              }}
            />
          );
        }, []);
    
    return (
        <div>
            <h1>Chart Page</h1>
            {chart}
        </div>
    )
}

export default ChartPage;