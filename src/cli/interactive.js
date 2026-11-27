import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const interactive = () => {
  // Write your code here
  // Use readline module for interactive CLI
  // Support commands: uptime, cwd, date, exit
  // Handle Ctrl+C and unknown commands

  const rl = readline.createInterface({ input, output });

  output.write('>\n');

  rl.on('line', (input) => {
    switch (input.trim()) {
      case 'uptime':
        console.log(`Uptime: ${process.uptime()}`);
        break;
      case 'cwd':
        console.log(`Current working directory: ${process.cwd()}`);
        break;
      case 'date':
        console.log(`Current date: ${new Date().toISOString()}`);
        break;
      case 'exit':
        console.log('Goodbye!');
        rl.close();
        break;
      default:
        console.log(`Unknown command: ${input}`);
    }
  });

  rl.on('SIGINT', () => {
    console.log('Goodbye!');
    rl.close();
  });
};

interactive();
