import { parseArgs } from 'node:util';

const hexToRgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const colorize = (text, hex) => {
  if (!hex) return text;
  const [r, g, b] = hexToRgb(hex);
  return `\x1b[38;2;${r};${g};${b}m${text}\x1b[0m`;
};

const progress = () => {
  const { values } = parseArgs({
    options: {
      duration: { type: 'string', default: '5000' },
      interval: { type: 'string', default: '100' },
      length: { type: 'string', default: '30' },
      color: { type: 'string' },
    },
    strict: false,
  });

  const start = Date.now();

  const timer = setInterval(() => {
    const elapsed = Date.now() - start;
    const percent = Math.min(100, Math.floor((elapsed / values.duration) * 100));

    const filled = Math.round((percent / 100) * values.length);
    const bar = colorize('█'.repeat(filled), values.color) + '░'.repeat(values.length - filled);

    process.stdout.write(`\r[${bar}] ${percent}%`);

    if (percent >= 100) {
      clearInterval(timer);
      process.stdout.write('\n');
    }
  }, values.interval);
};

progress();
