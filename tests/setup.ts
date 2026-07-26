import { spawn, ChildProcess } from 'child_process';
import { beforeAll, afterAll } from 'vitest';

let mockServer: ChildProcess;

async function waitForServer(url: string, maxAttempts = 10): Promise<boolean> {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return true;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  return false;
}

beforeAll(async () => {
  mockServer = spawn('npx', ['tsx', 'mock-api/server.ts'], {
    stdio: 'pipe',
    detached: false,
  });

  const started = await waitForServer('http://localhost:3001/organizations?page=1&pageSize=1');

  if (!started) {
    mockServer.kill();
    throw new Error('Mock server failed to start');
  }
}, 10000);

afterAll(() => {
  if (mockServer) {
    mockServer.kill('SIGTERM');
  }
});
