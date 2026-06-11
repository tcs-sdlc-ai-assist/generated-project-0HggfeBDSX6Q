import React from 'react';

const CHANNELS = [
  {
    id: 'portal',
    label: 'Portal',
    description: 'Self-service online enrollment via member portal',
    icon: function PortalIcon(props) {
      return React.createElement(
        'svg',
        { ...props, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, viewBox: '0 0 24 24' },
        React.createElement('path', {
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          d: 'M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25',
        })
      );
    },
  },
  {
    id: 'paper',
    label: 'Paper',
    description: 'Physical paper application processed manually',
    icon: function PaperIcon(props) {
      return React.createElement(
        'svg',
        { ...props, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, viewBox: '0 0 24 24' },
        React.createElement('path', {
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          d: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
        })
      );
    },
  },
  {
    id: 'broker',
    label: 'Broker',
    description: 'Third-party broker assisted enrollment',
    icon: function BrokerIcon(props) {
      return React.createElement(
        'svg',
        { ...props, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, viewBox: '0 0 24 24' },
        React.createElement('path', {
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          d: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z',
        })
      );
    },
  },
  {
    id: 'provider',
    label: 'Provider',
    description: 'Provider-facilitated enrollment at point of care',
    icon: function ProviderIcon(props) {
      return React.createElement(
        'svg',
        { ...props, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, viewBox: '0 0 24 24' },
        React.createElement('path', {
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          d: 'M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008V7.5z',
        })
      );
    },
  },
];

export function ChannelSelector({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Select enrollment channel</legend>
      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        role="radiogroup"
        aria-label="Enrollment channel"
      >
        {CHANNELS.map((channel) => {
          const isSelected = value === channel.id;
          return (
            <label
              key={channel.id}
              className={`flex items-start gap-4 p-4 rounded-card ring-1 cursor-pointer transition-all duration-200 motion-reduce:transition-none ${
                isSelected
                  ? 'ring-accent bg-accent-fg shadow-sm'
                  : 'ring-border bg-bg hover:ring-text-muted'
              }`}
            >
              <input
                type="radio"
                name="enrollment-channel"
                value={channel.id}
                checked={isSelected}
                onChange={() => onChange(channel.id)}
                className="sr-only"
              />
              <span
                className={`flex-shrink-0 w-10 h-10 rounded-btn flex items-center justify-center ${
                  isSelected ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-text-muted'
                }`}
              >
                <channel.icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex-1 min-w-0">
                <span
                  className={`block text-sm font-medium ${
                    isSelected ? 'text-accent' : 'text-text'
                  }`}
                >
                  {channel.label}
                </span>
                <span className="block text-xs text-text-muted mt-0.5">
                  {channel.description}
                </span>
              </span>
              {isSelected && (
                <svg
                  className="w-5 h-5 text-accent flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
