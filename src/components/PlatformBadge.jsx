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
