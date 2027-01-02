import { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { audio, isMuted } from '../lib/feedback';
import { drawKooz, type Game, loadFonts, playTune, seconds, SIZE, TIPS } from '../lib/koozShow';
import { shareFile } from '../lib/share';
import { Icon } from './Icon';

// WhatsApp wants MP4; WebM is what older browsers can record
const TYPES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm'];

/** Plays the show and records that same take, so sharing is one tap afterwards. */
export function KoozShow({ name, goals, games: now }: { name: string; goals: number; games: Game[] }) {
  // taken once at opening: a new array on every render would restart the show
  const [games] = useState(now);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stop = useRef<() => void>(undefined);
  const [video, setVideo] = useState<File>();
  // with reduced motion nothing plays until asked, so there is nothing to wait for yet
  const [played, setPlayed] = useState(false);

  const play = useCallback(() => {
    stop.current?.();
    setPlayed(true);
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const ac = audio();
    void ac.resume();
    const out = ac.createGain();
    if (!isMuted()) out.connect(ac.destination);

    let recorder: MediaRecorder | undefined;
    const type = window.MediaRecorder && TYPES.find((m) => MediaRecorder.isTypeSupported(m));
    if (type) {
      const tape = ac.createMediaStreamDestination(); // the video has sound even on a muted phone
      out.connect(tape);
      const stream = new MediaStream([...el.captureStream(30).getTracks(), ...tape.stream.getTracks()]);
      const parts: Blob[] = [];
      recorder = new MediaRecorder(stream, { mimeType: type });
      recorder.addEventListener('dataavailable', (e) => parts.push(e.data));
      recorder.addEventListener('stop', () => {
        const mime = type.split(';')[0];
        setVideo(new File(parts, `kooz.${mime.split('/')[1]}`, { type: mime }));
      });
      recorder.start();
    }
    playTune(ac, out, games.length);
    const length = seconds(games.length);

    const from = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const s = Math.min(length, Math.max(0, (now - from) / 1000));
      drawKooz(ctx, s, name, goals, games);
      if (s < length) frame = requestAnimationFrame(tick);
      else if (recorder?.state === 'recording') recorder.stop();
    });

    stop.current = () => {
      cancelAnimationFrame(frame);
      out.disconnect();
      if (recorder?.state === 'recording') {
        // a cut take is not a video to share
        recorder.ondataavailable = null;
        const cut = recorder;
        cut.addEventListener('stop', () => setVideo(undefined));
        cut.stop();
      }
    };
  }, [name, goals, games]);

  useEffect(() => {
    let gone = false;
    void loadFonts(
      [
        name,
        ...games.map((g) => g.vs),
        t('kooz.breaking'),
        t('kooz.story'),
        t('kooz.how'),
        ...TIPS.map((k) => t(k)),
      ].join(' '),
    ).then(() => {
      if (gone) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches)
        drawKooz(canvas.current!.getContext('2d')!, seconds(games.length), name, goals, games);
      else play();
    });
    return () => {
      gone = true;
      stop.current?.();
    };
  }, [name, goals, games, play]);

  return (
    <div className="flex flex-col gap-3">
      <canvas ref={canvas} {...SIZE} aria-hidden className="mx-auto max-h-[56dvh] max-w-full rounded-card" />
      <div className="sr-only">
        <p>
          {name}: {t('results.conceded', { n: goals })}
        </p>
        <ul>
          {games.map((g, i) => (
            <li key={i}>
              {g.lost} - {g.won} {t('kooz.vs', { names: g.vs })}
            </li>
          ))}
        </ul>
        <p>{t('kooz.how')}</p>
        <ul>
          {TIPS.map((k) => (
            <li key={k}>{t(k)}</li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2">
        <button type="button" className="ghost flex-1" onClick={play}>
          {t(played ? 'kooz.replay' : 'kooz.play')}
        </button>
        {played && (
          <button type="button" className="go flex-1" disabled={!video} onClick={() => video && void shareFile(video)}>
            <Icon name="send" /> {video ? t('kooz.share') : t('kooz.recording')}
          </button>
        )}
      </div>
    </div>
  );
}
