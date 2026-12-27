let context: AudioContext | undefined;
// A very short, filtered noise transient. Silent unless the player opts in.
export function knock(capture: boolean) {
  try {
    if (!window.AudioContext) return;
    context ??= new AudioContext();
    const audio = context;
    if (audio.state === "suspended") void audio.resume().catch(() => {});
    const buffer = audio.createBuffer(
      1,
      Math.round(audio.sampleRate * (capture ? 0.074 : 0.045)),
      audio.sampleRate,
    );
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++)
      channel[i] = (Math.random() * 2 - 1) * 0.36 * Math.exp((-6 * i) / channel.length);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = capture ? 950 : 1600;
    source.connect(filter).connect(audio.destination);
    source.start();
  } catch {
    /* The board remains operable if audio is unavailable. */
  }
}
