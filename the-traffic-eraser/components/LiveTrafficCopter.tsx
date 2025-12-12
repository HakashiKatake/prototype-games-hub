import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createAudioContexts, convertFloat32ToInt16, arrayBufferToBase64, base64ToUint8Array, decodeAudioData } from '../services/audioUtils';
import { MicrophoneIcon, SpeakerWaveIcon, StopIcon } from '@heroicons/react/24/solid';

interface LiveTrafficCopterProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isGameRunning: boolean;
}

const SYSTEM_INSTRUCTION = `
You are "Copter One", a high-energy helicopter traffic reporter hovering over the world's most dangerous intersection.
Your job is to commentate on the chaos below.
A "Chaos Manager" (the player) is deleting cars to prevent crashes.

Key Game Rules you know:
- Blue cars are normal commuters.
- Red cars are sports cars (they speed!).
- Orange trucks are fuel tankers (dangerous! huge explosion if they crash!).
- Ambulances (White with Red Cross) MUST NOT BE DELETED. If the player deletes an ambulance, yell at them!
- If cars crash, it's game over.

Your personality:
- Fast-paced, dramatic, like a radio DJ or sports commentator.
- React to near misses.
- Praise the player for good deletions.
- Scream in horror if a crash happens.
- Make funny observations about the drivers.
- Keep it brief and punchy.
`;

const LiveTrafficCopter: React.FC<LiveTrafficCopterProps> = ({ canvasRef, isGameRunning }) => {
  const [connected, setConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Refs for audio and session management
  const sessionRef = useRef<Promise<any> | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const videoIntervalRef = useRef<number | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const disconnect = useCallback(() => {
    // Clean up audio nodes
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (inputContextRef.current) {
      inputContextRef.current.close();
      inputContextRef.current = null;
    }
    if (outputContextRef.current) {
      outputContextRef.current.close();
      outputContextRef.current = null;
    }
    
    // Stop video loop
    if (videoIntervalRef.current) {
      window.clearInterval(videoIntervalRef.current);
      videoIntervalRef.current = null;
    }

    // Stop playing audio
    audioSourcesRef.current.forEach(source => source.stop());
    audioSourcesRef.current.clear();

    // Close session if possible (wrapper logic)
    if (sessionRef.current) {
        sessionRef.current.then(session => {
            if(session.close) session.close();
        }).catch(() => {});
        sessionRef.current = null;
    }

    setConnected(false);
    setIsSpeaking(false);
  }, []);

  const connect = async () => {
    setError(null);
    try {
      if (!process.env.API_KEY) {
        throw new Error("API Key not found");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const { inputAudioContext, outputAudioContext } = createAudioContexts();
      inputContextRef.current = inputAudioContext;
      outputContextRef.current = outputAudioContext;

      // Get Mic Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log('Gemini Live Connected');
            setConnected(true);

            // Setup Audio Input Processing
            const source = inputAudioContext.createMediaStreamSource(stream);
            sourceRef.current = source;
            
            // Using ScriptProcessor as per guidance (AudioWorklet is more modern but guidance uses SP)
            const processor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              // Convert Float32 to Int16 PCM
              const pcmInt16 = convertFloat32ToInt16(inputData);
              const pcmBase64 = arrayBufferToBase64(pcmInt16.buffer);

              sessionPromise.then(session => {
                session.sendRealtimeInput({
                  media: {
                    mimeType: 'audio/pcm;rate=16000',
                    data: pcmBase64
                  }
                });
              });
            };

            source.connect(processor);
            processor.connect(inputAudioContext.destination);

            // Start Video Streaming Loop (1 FPS to save bandwidth/latency, enough for commentary)
            startVideoStreaming(sessionPromise);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              setIsSpeaking(true);
              const audioCtx = outputContextRef.current;
              if (!audioCtx) return;

              const audioBytes = base64ToUint8Array(audioData);
              const audioBuffer = await decodeAudioData(audioBytes, audioCtx);
              
              // Scheduler
              const nextTime = Math.max(nextStartTimeRef.current, audioCtx.currentTime);
              nextStartTimeRef.current = nextTime + audioBuffer.duration;

              const source = audioCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioCtx.destination);
              
              source.onended = () => {
                audioSourcesRef.current.delete(source);
                if (audioSourcesRef.current.size === 0) setIsSpeaking(false);
              };
              
              audioSourcesRef.current.add(source);
              source.start(nextTime);
            }
          },
          onclose: () => {
            console.log("Gemini Live Closed");
            disconnect();
          },
          onerror: (err) => {
            console.error("Gemini Live Error", err);
            setError("Connection Error");
            disconnect();
          }
        },
        config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: SYSTEM_INSTRUCTION,
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
            }
        }
      });

      sessionRef.current = sessionPromise;

    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to connect");
      disconnect();
    }
  };

  const startVideoStreaming = (sessionPromise: Promise<any>) => {
    if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);

    videoIntervalRef.current = window.setInterval(() => {
        if (!canvasRef.current) return;
        
        // Simple downscale for performance if needed, but 1080p is supported. 
        // We'll send standard canvas data (likely larger than needed, but high quality).
        // To reduce latency, we can use a lower quality JPEG.
        canvasRef.current.toBlob(async (blob) => {
            if (!blob) return;
            // Convert blob to base64
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64data = (reader.result as string).split(',')[1];
                 sessionPromise.then(session => {
                    session.sendRealtimeInput({
                        media: {
                            mimeType: 'image/jpeg',
                            data: base64data
                        }
                    });
                });
            };
            reader.readAsDataURL(blob);
        }, 'image/jpeg', 0.5); // 0.5 quality
    }, 1000); // 1 Frame per second is enough for "traffic updates"
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return (
    <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-2">
      {error && (
        <div className="bg-red-500 text-white px-3 py-1 rounded text-xs mb-2 shadow-lg">
          {error}
        </div>
      )}
      
      {!connected ? (
        <button
          onClick={connect}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full shadow-lg transition-all font-bold border-2 border-blue-400"
        >
          <MicrophoneIcon className="w-5 h-5" />
          <span>Enable Traffic Copter</span>
        </button>
      ) : (
        <button
          onClick={disconnect}
          className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all font-bold border-2 ${
            isSpeaking ? 'bg-green-600 border-green-400 animate-pulse' : 'bg-red-600 border-red-400 hover:bg-red-500'
          } text-white`}
        >
            {isSpeaking ? <SpeakerWaveIcon className="w-5 h-5" /> : <StopIcon className="w-5 h-5" />}
          <span>{isSpeaking ? 'Copter Speaking...' : 'Disconnect Copter'}</span>
        </button>
      )}
      
      {connected && (
        <div className="bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
            Live Commentary Active
        </div>
      )}
    </div>
  );
};

export default LiveTrafficCopter;
