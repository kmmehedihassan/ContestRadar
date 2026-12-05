import { PLATFORMS } from '../platforms.js';

export default function PlatformBadge({ platform }) {
  const p = PLATFORMS[platform] ?? { name: platform, color: '#888' };
  return (
    <span className="badge" style={{ '--pc': p.color }}>
      <span className="dot" />
      {p.name}
    </span>
  );
}

export function PlatformAvatar({ platform, size = 40 }) {
  const p = PLATFORMS[platform] ?? { short: '?', color: '#888', name: platform };
  return (
    <span className="avatar" style={{ '--pc': p.color, width: size, height: size }} title={p.name} aria-hidden>
      {p.short}
    </span>
  );
}
