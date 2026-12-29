const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

// server.js binds literal values and exports nothing, so the suite hard-codes them.
const HOST = '127.0.0.1';
const PORT = 3000;
const ROOT = path.resolve(__dirname, '..');
const READY_LINE = 'Server running at http://127.0.0.1:3000/';
const READY_TIMEOUT_MS = 5000;
const READY_POLL_MS = 50;

// Expected values are declared independently of server.js: importing them from the
// implementation would make every assertion a tautology.
const GOOD_EVENING_BODY = 'Good evening';
const LEGACY_BODY = 'Hello, World!\n';
const PLAIN_TEXT = 'text/plain';

let child;
let childStdout = '';
let childStderr = '';
let childError = null;

// A child terminated by a signal keeps exitCode null and sets signalCode; a failed
// spawn sets exitCode and emits no 'exit' event, so one predicate covers all three.
function hasExited() {
  return childError !== null || child.exitCode !== null || child.signalCode !== null;
}

function portIsFree() {
  return new Promise((resolve) => {
    const probe = net.createServer();
    probe.once('error', () => resolve(false));
    probe.once('listening', () => {
      probe.close(() => resolve(true));
    });
    probe.listen(PORT, HOST);
  });
}

function httpGet(urlPath, timeoutMs = READY_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: HOST,
        port: PORT,
        path: urlPath,
        method: 'GET',
        agent: false,
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
        res.on('error', reject);
      }
    );
    // A socket that never answers would otherwise leave the promise pending forever
    // and the readiness deadline would never be evaluated.
    req.on('timeout', () => req.destroy(new Error('request timed out')));
    req.on('error', reject);
    req.end();
  });
}

async function waitForReady(deadlineMs) {
  const deadline = Date.now() + deadlineMs;
  for (;;) {
    if (!hasExited()) {
      let answered = false;
      try {
        // An attempt gets only the budget that is left, so the poll cannot outlive
        // the deadline by a fresh full timeout.
        await httpGet('/', Math.max(1, deadline - Date.now()));
        answered = true;
      } catch (error) {
        if (Date.now() >= deadline) {
          throw new Error(
            `server did not become ready within ${deadlineMs} ms (last error: ${error.message}); stderr: ${childStderr}`
          );
        }
      }
      // A foreign listener that took the port after the precondition check can
      // answer the probe, so the child is checked again before its answer counts.
      if (answered && !hasExited()) {
        return;
      }
    }
    // A failed spawn sets childError and may never emit 'exit', so it is reported
    // before the exit state that it also sets.
    if (childError !== null) {
      throw new Error(
        `server failed to start (spawn error: ${childError.message}); stderr: ${childStderr}`
      );
    }
    if (hasExited()) {
      throw new Error(
        `server exited before becoming ready (exit code ${child.exitCode}, signal ${child.signalCode}); stderr: ${childStderr}`
      );
    }
    await new Promise((resolve) => setTimeout(resolve, READY_POLL_MS));
  }
}

before(async () => {
  if (!(await portIsFree())) {
    throw new Error('precondition failed: 127.0.0.1:3000 is already in use');
  }

  child = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  // A failed spawn reports its cause only through 'error', which is thrown as
  // uncaught without a listener; it is stored for waitForReady to abort on.
  child.on('error', (error) => {
    childError = error;
  });
  child.stdout.on('data', (chunk) => {
    childStdout += chunk.toString('utf8');
  });
  child.stderr.on('data', (chunk) => {
    childStderr += chunk.toString('utf8');
  });

  await waitForReady(READY_TIMEOUT_MS);
});

after(async () => {
  // A before hook that failed the precondition spawned nothing, so there is no
  // teardown to verify and the foreign listener is what holds the port.
  if (!child) {
    return;
  }
  // A killed but unreaped child still holds the port, so the exit is awaited
  // before the port is checked; otherwise the next run fails with EADDRINUSE.
  // A child that already exited, by code or by signal, has already fired 'exit'
  // and must not be awaited again.
  if (!hasExited()) {
    const exited = new Promise((resolve) => child.once('exit', resolve));
    child.kill('SIGTERM');
    await exited;
  }
  assert.equal(await portIsFree(), true, 'port 3000 is still in use after teardown');
});

describe('GET /good-evening', () => {
  it('responds 200 with Content-Type text/plain', async () => {
    const response = await httpGet('/good-evening');
    assert.equal(response.statusCode, 200);
    assert.equal(response.headers['content-type'], PLAIN_TEXT);
  });

  it('responds with the exact 12-byte body "Good evening"', async () => {
    const response = await httpGet('/good-evening');
    assert.equal(response.headers['content-length'], '12');
    assert.deepEqual(response.body, Buffer.from(GOOD_EVENING_BODY));
  });
});

describe('preserved behavior', () => {
  it('GET /hello-world still returns 200, text/plain and the unchanged 14-byte body', async () => {
    const response = await httpGet('/hello-world');
    assert.equal(response.statusCode, 200);
    assert.equal(response.headers['content-type'], PLAIN_TEXT);
    assert.equal(response.headers['content-length'], '14');
    assert.deepEqual(response.body, Buffer.from(LEGACY_BODY));
  });

  it('GET / still returns the unchanged 14-byte body from the default branch', async () => {
    const response = await httpGet('/');
    assert.equal(response.statusCode, 200);
    assert.equal(response.headers['content-length'], '14');
    assert.deepEqual(response.body, Buffer.from(LEGACY_BODY));
  });
});

describe('startup', () => {
  it('starts without errors and announces readiness on stdout', () => {
    assert.equal(
      child.exitCode,
      null,
      `server exited before the startup case ran; stderr: ${childStderr}`
    );
    assert.equal(
      child.signalCode,
      null,
      `server was killed by a signal before the startup case ran; stderr: ${childStderr}`
    );
    assert.equal(childStderr, '');
    assert.ok(
      childStdout.includes(READY_LINE),
      `stdout did not include ${JSON.stringify(READY_LINE)}: ${JSON.stringify(childStdout)}`
    );
  });
});
