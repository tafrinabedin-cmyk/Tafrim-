import { Loader2, Mic, Square, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { transcribeAudio } from '../utils/api';
import { formatDurationSeconds } from '../utils/storeLogic';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  onError?: (message: string) => void;
  label?: string;
  compact?: boolean;
  allowFileUpload?: boolean;
}

export function VoiceInputButton({
  onTranscript,
  onError,
  label = 'Voice input',
  compact = false,
  allowFileUpload = false,
}: VoiceInputButtonProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const processAudioBlob = async (blob: Blob) => {
    setStatus('transcribing');
    try {
      const transcript = await transcribeAudio(blob);
      if (!transcript) {
        onError?.('No speech was detected in that audio clip. Please try again.');
      } else {
        onTranscript(transcript);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Audio transcription failed.';
      onError?.(msg);
    } finally {
      setStatus('idle');
      setElapsedSeconds(0);
    }
  };

  const stopRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError?.('Microphone recording is not supported in this browser. Try uploading an audio file.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const chosenType = preferredTypes.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = chosenType
        ? new MediaRecorder(stream, { mimeType: chosenType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        const mimeType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        if (audioBlob.size < 100) {
          setStatus('idle');
          setElapsedSeconds(0);
          onError?.('Recorded clip was too short. Hold for a moment and speak clearly.');
          return;
        }
        void processAudioBlob(audioBlob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setElapsedSeconds(0);
      setStatus('recording');
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow microphone access or upload an audio clip.'
          : 'Unable to access microphone. Check your browser audio permissions or upload an audio file.';
      onError?.(msg);
      setStatus('idle');
    }
  };

  const handleToggle = () => {
    if (status === 'recording') {
      stopRecording();
    } else if (status === 'idle') {
      void startRecording();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    void processAudioBlob(file);
  };

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={handleToggle}
        disabled={status === 'transcribing'}
        aria-label={
          status === 'recording'
            ? `Stop ${label}`
            : status === 'transcribing'
              ? 'Transcribing audio'
              : label
        }
        className={`min-h-[40px] px-3 py-2 rounded-xl font-medium text-xs flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
          status === 'recording'
            ? 'bg-rose-500 text-white hover:bg-rose-400'
            : status === 'transcribing'
              ? 'bg-slate-800 text-slate-300 cursor-wait'
              : 'bg-[#151B31] border border-slate-700/80 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200'
        }`}
      >
        {status === 'recording' ? (
          <>
            <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              Stop · {formatDurationSeconds(elapsedSeconds)}
            </span>
          </>
        ) : status === 'transcribing' ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>Transcribing</span>
          </>
        ) : (
          <>
            <Mic className="w-4 h-4 text-cyan-300" aria-hidden="true" />
            {!compact && <span>{label}</span>}
          </>
        )}
      </button>

      {allowFileUpload && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload audio file for transcription"
          />
          <button
            type="button"
            disabled={status !== 'idle'}
            onClick={() => fileInputRef.current?.click()}
            title="Upload audio clip to transcribe"
            aria-label="Upload audio clip to transcribe"
            className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-[#151B31] border border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-600 transition-colors flex items-center justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-50"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
