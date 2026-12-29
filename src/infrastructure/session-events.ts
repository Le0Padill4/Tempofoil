// No handles, profile data or credentials cross tabs. A notification only
// requests a new session check, never grants access or activates sync.
const channelName = "tempofoil/session-change/v1";
export function sessionChanged() {
  try {
    const channel = new BroadcastChannel(channelName);
    channel.postMessage("refresh");
    channel.close();
  } catch {
    /* Session checks also run when a tab regains focus. */
  }
}
export function onSessionChange(refresh: () => void) {
  try {
    const channel = new BroadcastChannel(channelName);
    channel.onmessage = ({ data }) => {
      if (data === "refresh") refresh();
    };
    return () => channel.close();
  } catch {
    return () => {};
  }
}
