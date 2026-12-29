'use client';

import { useEffect, useState } from 'react';

let firstLoad = true;

/** Fades between routes. No fade on a full page load or refresh. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [fade] = useState(() => !firstLoad);
  useEffect(() => {
    firstLoad = false;
  }, []);
  return <div className={`flex flex-1 flex-col ${fade ? 'page-fade' : ''}`}>{children}</div>;
}
