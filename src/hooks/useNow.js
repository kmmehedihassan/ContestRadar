import { useEffect, useState } from 'react';

// Current time, refreshed every `interval` ms. Aligns to the next whole second so countdowns tick together.
export function useNow(interval = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    let id;
    const tick = () => {
      setNow(Date.now());
      id = setTimeout(tick, interval - (Date.now() % interval));
    };
    id = setTimeout(tick, interval - (Date.now() % interval));
    return () => clearTimeout(id);
  }, [interval]);
  return now;
}
