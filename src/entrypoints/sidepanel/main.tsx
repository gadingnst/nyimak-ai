import '@/designs/styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import RecorderPage from '@/modules/Recorder/Recorder.page';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <RecorderPage />
  </StrictMode>
);
