// Legt die Sprecherstimme nach timeline.json unter ein stummes Video.
// timeline.voFile = {src, cuts: [[von, bis], …] (Sekunden in der Tondatei), at: [Startzeit je Schnitt]}
// node scripts/vo-mux.mjs <timeline.json> <silent.mp4> <out.mp4>
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const [tl, video, out] = process.argv.slice(2);
const {voFile: v, duration} = JSON.parse(readFileSync(tl, 'utf8'));
const cuts = v.cuts ?? [[0, 999]];
const at = Array.isArray(v.at) ? v.at : [v.at];
const parts = cuts.map(([a, b], i) => `[1:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${Math.max(0, Math.min(b, 900) - a - 0.04)}:d=0.04,adelay=${Math.round(at[i] * 1000)}:all=1[s${i}]`);
const mix = `${cuts.map((_, i) => `[s${i}]`).join('')}amix=inputs=${cuts.length}:normalize=0,apad=whole_dur=${duration},loudnorm=I=-16:TP=-1.5[a]`;
const fc = [...parts, mix].join(';').replace(/,afade=t=out:st=[\d.]+:d=0\.04(?=,adelay=\d+:all=1\[s\d+\])/g, (m, o, s) => (cuts.length === 1 && !v.cuts ? '' : m));
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', v.src, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', String(duration), out], {stdio: 'inherit'});
process.exit(r.status ?? 1);
