import type { ProcessingStep, RecordingResult, RecordingSources, RecordingState } from '@/packages/libs/Recorder/interface';
import type { Settings } from '@/packages/libs/Settings/interface';

/**
 * Every message between the extension's contexts, by name: what it carries and what it answers.
 * - `recorder:*` go from the side panel or dashboard to the background.
 * - `recorder:state-changed` goes from the background to every open page.
 * - `offscreen:*` go from the background to the offscreen document.
 * - `processing:*` go from the offscreen document to the background.
 */
export interface MessageMap {
  'recorder:get-state': { payload: void; response: RecordingState; };
  'recorder:start': { payload: { sources: RecordingSources; tabId?: number; title?: string; }; response: RecordingState; };
  'recorder:stop': { payload: void; response: RecordingState; };
  'recorder:process': { payload: { sessionId: string; }; response: RecordingState; };
  'recorder:state-changed': { payload: RecordingState; response: void; };
  'offscreen:start': { payload: { streamId: string | null; sources: RecordingSources; sessionId: string; }; response: void; };
  'offscreen:stop': { payload: { sessionId: string; }; response: RecordingResult; };
  'offscreen:process': { payload: { sessionId: string; settings: Settings; }; response: void; };
  'processing:progress': { payload: { sessionId: string; step: ProcessingStep; done: number; total: number; }; response: void; };
  'processing:finished': { payload: { sessionId: string; error: string | null; }; response: void; };
}

export type MessageType = keyof MessageMap;

export type MessagePayload<K extends MessageType> = MessageMap[K]['payload'];

export type MessageResponse<K extends MessageType> = MessageMap[K]['response'];

/** Lets `sendMessage('recorder:stop')` skip the payload of messages that carry none. */
export type MessagePayloadArgs<K extends MessageType> = MessagePayload<K> extends void
  ? []
  : [payload: MessagePayload<K>];

export interface Message<K extends MessageType = MessageType> {
  type: K;
  payload: MessagePayload<K>;
}

/** What a handler sends back: a response, or the error it threw. */
export interface MessageReply<K extends MessageType = MessageType> {
  ok: boolean;
  response?: MessageResponse<K>;
  error?: string;
}
