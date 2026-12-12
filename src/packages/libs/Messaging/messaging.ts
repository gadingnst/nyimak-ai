import { type Browser, browser } from 'wxt/browser';

import type {
  Message,
  MessagePayload,
  MessagePayloadArgs,
  MessageReply,
  MessageResponse,
  MessageType
} from './interface';

/** Chrome's error when no context listens, for example no page open during a broadcast. */
const NO_RECEIVER_ERROR = 'Receiving end does not exist';

/** Thrown by `sendMessage` when contexts listen but none handles the message. */
const NO_HANDLER_ERROR = 'No handler answered';

function isMessage<K extends MessageType>(message: unknown, type: K): message is Message<K> {
  return typeof message === 'object' && message !== null && (message as Message).type === type;
}

/**
 * Sends a message to the other contexts and resolves with the handler's response
 * @param type - message name
 * @param args - payload, if the message carries one
 */
export async function sendMessage<K extends MessageType>(type: K, ...args: MessagePayloadArgs<K>): Promise<MessageResponse<K>> {
  const message: Message<K> = { type, payload: args[0] as MessagePayload<K> };
  const reply: MessageReply<K> | undefined = await browser.runtime.sendMessage(message);
  if (!reply) {
    throw new Error(`${NO_HANDLER_ERROR} ${type}`);
  }
  if (!reply.ok) {
    throw new Error(reply.error);
  }
  return reply.response as MessageResponse<K>;
}

/**
 * Sends a message that may have no receiver, such as a state change while no page is open
 * @param type - message name
 * @param args - payload, if the message carries one
 */
export async function broadcastMessage<K extends MessageType>(type: K, ...args: MessagePayloadArgs<K>): Promise<void> {
  try {
    await sendMessage(type, ...args);
  } catch (error) {
    const isUnheard = error instanceof Error
      && (error.message.includes(NO_RECEIVER_ERROR) || error.message.startsWith(NO_HANDLER_ERROR));
    if (!isUnheard) {
      throw error;
    }
  }
}

/**
 * Handles one message type in this context
 * @param type - message name
 * @param handler - returns the response, or a promise of it
 * @returns function that removes the handler
 */
export function onMessage<K extends MessageType>(
  type: K,
  handler: (payload: MessagePayload<K>, sender: Browser.runtime.MessageSender) => MessageResponse<K> | Promise<MessageResponse<K>>
): () => void {
  const listener = (message: unknown, sender: Browser.runtime.MessageSender, sendResponse: (reply: MessageReply<K>) => void) => {
    if (!isMessage(message, type)) return false;
    Promise.resolve()
      .then(() => handler(message.payload, sender))
      .then(
        response => sendResponse({ ok: true, response }),
        (error: unknown) => sendResponse({ ok: false, error: error instanceof Error ? error.message : String(error) })
      );
    // Keeps the channel open for the asynchronous response.
    return true;
  };
  browser.runtime.onMessage.addListener(listener);
  return () => browser.runtime.onMessage.removeListener(listener);
}
