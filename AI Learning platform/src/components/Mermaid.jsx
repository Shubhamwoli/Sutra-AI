import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: true,
  theme: 'dark',
  securityLevel: 'loose',
  fontFamily: 'Inter, sans-serif',
});

const Mermaid = ({ chart }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && chart) {
      ref.current.removeAttribute('data-processed');
      mermaid.contentLoaded();
      
      const renderChart = async () => {
        try {
          const { svg } = await mermaid.render(`mermaid-${Math.floor(Math.random() * 10000)}`, chart);
          if (ref.current) {
            ref.current.innerHTML = svg;
          }
        } catch (err) {
          console.error('Mermaid render error:', err);
        }
      };
      
      renderChart();
    }
  }, [chart]);

  return (
    <div 
      className="mermaid flex justify-center my-6 bg-white/5 p-6 rounded-2xl border border-white/10" 
      ref={ref}
    >
      {chart}
    </div>
  );
};

export default Mermaid;
