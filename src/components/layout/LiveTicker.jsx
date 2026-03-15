import React, { useEffect, useRef } from 'react';
import { tickerEvents } from '../../utils/mockData';

const LiveTicker = () => {
  const tickerRef = useRef(null);

  // Duplicate events for seamless loop
  const events = [...tickerEvents, ...tickerEvents];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-charcoal text-white overflow-hidden no-print">
      <div className="flex items-center h-12">
        {/* Live Badge */}
        <div className="flex-shrink-0 px-6 border-r border-white/20">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
            <span className="font-bold text-sm uppercase">Live</span>
          </div>
        </div>

        {/* Scrolling Content */}
        <div className="flex-1 overflow-hidden">
          <div ref={tickerRef} className="flex animate-ticker whitespace-nowrap">
            {events.map((event, index) => (
              <div
                key={index}
                className="inline-flex items-center px-8 text-sm font-medium"
              >
                <span className="mr-2">{event.icon}</span>
                <span className="text-gold">{event.text}</span>
                <span className="mx-4 text-gold/40">•</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTicker;
