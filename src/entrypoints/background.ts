import { defineBackground } from 'wxt/utils/define-background';

import { openSidePanelOnActionClick } from '@/packages/libs/Extension/sidePanel';
import registerRecorderController from '@/packages/libs/Recorder/Recorder.background';

export default defineBackground(() => {
  openSidePanelOnActionClick();
  registerRecorderController();
});
