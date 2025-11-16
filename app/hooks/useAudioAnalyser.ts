import { useCallback, useEffect, useRef, useState } from 'react';
import type { EnergyBands } from '../lib/renderers/types';

const defaultEnergy: EnergyBands = { bass: 0, mid: 0, treble: 0, overall: 0 };

const useAudioAnalyser = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const rafRef = useRef<number>();
  const energyRef = useRef<EnergyBands>({ ...defaultEnergy });

  const [isPlaying, setIsPlaying] = useState(false);
  const [fileName, setFileName] = useState('');

  const ensureAnalyser = useCallback(async () => {
    if (!audioRef.current) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    if (!sourceRef.current && audioCtxRef.current) {
      sourceRef.current = audioCtxRef.current.createMediaElementSource(audioRef.current);
    }
    if (!analyserRef.current && audioCtxRef.current && sourceRef.current) {
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      analyserRef.current.smoothingTimeConstant = 0.8;
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioCtxRef.current.destination);
      dataArrayRef.current = new Uint8Array(analyserRef.current.frequencyBinCount);

      const updateEnergy = () => {
        if (!analyserRef.current || !dataArrayRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        const data = dataArrayRef.current;
        const len = data.length;
        const bassEnd = Math.floor(len * 0.15);
        const midEnd = Math.floor(len * 0.6);
        let bass = 0;
        let mid = 0;
        let treble = 0;
        for (let i = 0; i < len; i += 1) {
          const value = data[i] / 255;
          if (i < bassEnd) bass += value;
          else if (i < midEnd) mid += value;
          else treble += value;
        }
        bass /= bassEnd || 1;
        mid /= midEnd - bassEnd || 1;
        treble /= len - midEnd || 1;
        const smooth = (prev: number, next: number) => prev * 0.8 + next * 0.2;
        energyRef.current = {
          bass: smooth(energyRef.current.bass, bass),
          mid: smooth(energyRef.current.mid, mid),
          treble: smooth(energyRef.current.treble, treble),
          overall: smooth(energyRef.current.overall, (bass + mid + treble) / 3),
        };
        rafRef.current = requestAnimationFrame(updateEnergy);
      };
      updateEnergy();
    }
  }, []);

  const loadFile = useCallback(
    async (file: File) => {
      if (!audioRef.current) return;
      const url = URL.createObjectURL(file);
      audioRef.current.src = url;
      setFileName(file.name);
      await ensureAnalyser();
      await audioRef.current.play();
    },
    [ensureAnalyser],
  );

  const togglePlayback = useCallback(async () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      await ensureAnalyser();
      await audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
  }, [ensureAnalyser]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onPause);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onPause);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return {
    audioRef,
    loadFile,
    togglePlayback,
    isPlaying,
    fileName,
    energyRef,
  };
};

export default useAudioAnalyser;
