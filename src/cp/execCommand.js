import { spawn } from 'node:child_process';

const execCommand = async () => {
  // Write your code here
  // Take command from CLI argument
  // Spawn child process
  // Pipe child stdout/stderr to parent stdout/stderr
  // Pass environment variables
  // Exit with same code as child
  const [command, ...args] = process.argv.slice(2);

  const child = spawn(command, args, { env: process.env });

  const exitCode = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code) => resolve(code ?? 1));
  });

  child.stdout.pipe(process.stdout);
  child.stderr.pipe(process.stderr);

  try {
    process.exitCode = await exitCode;
  } catch (err) {
    console.error(`Error setting exit code: ${err.message}`);
    process.exitCode = 1;
  }
};

execCommand();
