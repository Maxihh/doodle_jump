"use client";

import { useRef, useCallback } from "react";

export function useMusic() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const musicIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startMusic = useCallback(() => {
    if (audioCtxRef.current) return;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.15;
    masterGain.connect(ctx.destination);
    musicGainRef.current = masterGain;

    const melody = [
      523, 587, 659, 784, 659, 587, 523, 494,
      523, 659, 784, 880, 784, 659, 523, 587,
      440, 494, 523, 587, 659, 587, 523, 494,
      440, 523, 587, 659, 523, 494, 440, 392,
    ];
    const bass = [
      262, 262, 330, 330, 349, 349, 294, 294,
      262, 262, 330, 330, 349, 349, 392, 392,
      220, 220, 262, 262, 294, 294, 262, 262,
      220, 220, 262, 262, 294, 294, 220, 220,
    ];

    let noteIndex = 0;
    const tempo = 140;

    const playNote = (freq: number, duration: number, type: OscillatorType, gain: number) => {
      if (!audioCtxRef.current) return;
      const osc = audioCtxRef.current.createOscillator();
      const g = audioCtxRef.current.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.value = gain;
      g.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + duration / 1000);
      osc.connect(g);
      g.connect(masterGain);
      osc.start();
      osc.stop(audioCtxRef.current.currentTime + duration / 1000);
    };

    musicIntervalRef.current = setInterval(() => {
      if (!audioCtxRef.current) return;
      const idx = noteIndex % melody.length;
      playNote(melody[idx], tempo * 0.8, "square", 0.3);
      playNote(bass[idx], tempo * 0.9, "triangle", 0.4);
      if (idx % 4 === 0) {
        const noise = audioCtxRef.current.createOscillator();
        const ng = audioCtxRef.current.createGain();
        noise.type = "sawtooth";
        noise.frequency.value = 80;
        ng.gain.value = 0.3;
        ng.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + 0.08);
        noise.connect(ng);
        ng.connect(masterGain);
        noise.start();
        noise.stop(audioCtxRef.current.currentTime + 0.08);
      }
      noteIndex++;
    }, tempo);
  }, []);

  const stopMusic = useCallback(() => {
    if (musicIntervalRef.current) {
      clearInterval(musicIntervalRef.current);
      musicIntervalRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    musicGainRef.current = null;
  }, []);

  return { startMusic, stopMusic };
}
