/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Vintage retro RPG synthesizer using Web Audio API
class DQSoundSynthesizer {
  private ctx: AudioContext | null = null;

  private initContext() {
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      } catch (e) {
        console.warn("Web Audio is not supported in this environment:", e);
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  // Play a simple retro beep (like selecting an option)
  public playClick() {
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "square"; // Retro sound
    osc.frequency.setValueAtTime(880, this.ctx.currentTime); // A5 note
    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  // Play landmark checkpoint fan-fare
  public playLandmarkObtained() {
    this.initContext();
    if (!this.ctx) return;

    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    const duration = 0.12;

    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + idx * duration);

      gain.gain.setValueAtTime(0.1, this.ctx!.currentTime + idx * duration);
      gain.gain.exponentialRampToValueAtTime(0.005, this.ctx!.currentTime + (idx + 1) * duration);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(this.ctx!.currentTime + idx * duration);
      osc.stop(this.ctx!.currentTime + (idx + 1) * duration);
    });
  }

  // Play Level-Up Fanfare! (Beep-beep-beep-beep-beep-PEEP!)
  public playLevelUp() {
    this.initContext();
    if (!this.ctx) return;

    // Classic DQ speed notes scaling up
    // C5, D5, E5, F5, G5, A5, B5, C6
    const freqs = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50];
    const duration = 0.08;

    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + idx * duration);

      // The last note is held longer
      const isLast = idx === freqs.length - 1;
      const noteDur = isLast ? 0.4 : duration;

      gain.gain.setValueAtTime(0.12, this.ctx!.currentTime + idx * duration);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + idx * duration + noteDur);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(this.ctx!.currentTime + idx * duration);
      osc.stop(this.ctx!.currentTime + idx * duration + noteDur);
    });
  }

  // Play Prefecture Conquered! (Special longer fanfare)
  public playPrefectureConquered() {
    this.initContext();
    if (!this.ctx) return;

    // Beautiful retro chime
    const notes = [392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // G4, C5, E5, G5, C6, E6, G6
    const duration = 0.07;

    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = "triangle"; // Sweeter tone
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + idx * duration);

      const isLast = idx === notes.length - 1;
      const noteDur = isLast ? 0.6 : duration;

      gain.gain.setValueAtTime(0.15, this.ctx!.currentTime + idx * duration);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + idx * duration + noteDur);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(this.ctx!.currentTime + idx * duration);
      osc.stop(this.ctx!.currentTime + idx * duration + noteDur);
    });
  }
}

export const sound = new DQSoundSynthesizer();
