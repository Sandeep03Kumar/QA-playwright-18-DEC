# 1. Status


The server now answers `GET /good-evening` with HTTP 200, `Content-Type: text/plain` and the exact 12-byte body `Good evening`, while every other path still returns the 14-byte `Hello, World!\n` it returned before; a five-test suite starts the server, checks both answers and shuts it down. All six requirements the plan set (R1–R6) and both planned files are complete: `server.js` carries the route guard inside its existing request handler (commit `a7f514f`) and `test/good-evening.test.js` is the new suite (commits `66eae67`, `56916ce`, `85cfcd1`, `fb21108`). Before the work runs in production, one person has to review and merge the branch, and the suite has to be confirmed on Node.js 20, the oldest runtime the plan claims it runs on.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Completion: 90.9%
    "Completed Work (15h)" : 15
    "Remaining Work (1.5h)" : 1.5
```

| Complete | Remaining | Tests passing | Blocking |
|---|---|---|---|
| 90.9% (15 h) | 1.5 h | 5 of 5 | 1 |

The hours are what an engineer working with an AI coding assistant would need, with testing, review and corrections included.

# 2. Work Completed


| Capability | Status | Hours | Proven by | Not covered |
|---|---|---|---|---|
| `GET /good-evening` endpoint: HTTP 200, `Content-Type: text/plain`, exact 12-byte body `Good evening` | Complete | 2 | Two of the 5 passing tests assert status, media type, `Content-Length: 12` and the byte-exact body (`test/good-evening.test.js:157`) | The suite asks only for `GET`. Other methods on this path answer with the same 12-byte body, and `/good-evening?x=1` falls through to the legacy 14-byte body; both were checked by hand with `curl.exe`, neither has a case. |
| Preserved default response for every other path: `/hello-world` and `/` return 200, `text/plain`, `Content-Length: 14` and the byte-exact `Hello, World!\n` | Complete | 1 | Two of the 5 passing tests assert those four values on `/hello-world` and three of them on `/` (`test/good-evening.test.js:171`); the legacy statements at `server.js:14` are byte-identical to the commit the work started from | Other methods and `HEAD` on these paths have no case. |
| Startup, readiness line, empty stderr and port release | Complete | 1 | The 5th passing test asserts the child is still alive after the request cases, wrote nothing to stderr and printed `Server running at http://127.0.0.1:3000/` (`test/good-evening.test.js:188`); the teardown hook re-checks port 3000 after the exit | Nothing: every run of the suite exercises the start, the log line and the port release. |
| Automated suite on Node.js built-ins: three suites, five cases, and the harness that spawns, waits for, questions and stops the server | Complete | 11 | `node --test` from the repository root exits 0 with `# suites 3`, `# tests 5`, `# pass 5`, `# fail 0`; the quoted glob `node --test "test/**/*.test.js"` runs the same five; `node --test --test-name-pattern 'Good evening'` isolates one case | Three of the harness's own failure paths have no case: a spawn that fails, a peer that accepts the connection and never answers, and a foreign listener answering the readiness probe. Two others do work when exercised: holding port 3000 makes the run exit 1 with `precondition failed: 127.0.0.1:3000 is already in use`, and a pattern that matches no case starts and stops the server in about 0.2 s. |

# 3. Work Remaining


| Task | Why it matters | Priority | Hours | Blocks release |
|---|---|---|---|---|
| Review the diff on `server.js` and `test/good-evening.test.js`, decide the four harness points listed under Divergences, then merge the branch — leaving the untracked `blitzy/screenshots` directory in the checkout out of the merge | No one who owns the codebase has read this change yet, and four places where the suite goes beyond the plan's wording are the reviewer's to accept or send back | Medium | 0.5 | Yes |
| Confirm the suite and the server on Node.js 20, the oldest runtime the plan claims | Every run so far — the suite, the curl checks and the checks of the finished work — used Node.js 22.24.0, so running on Node.js 20 rests on the API set the suite uses rather than on a run | Low | 1 | No |
| Replace the `test` script in `package.json`, which is `echo "Error: no test specified" && exit 1`, with `node --test` | `npm test` is the only test command the manifest offers and it fails for anyone who tries it, which makes a tested repository look untested | Low | — | No |
| Add a CI job that runs `node --test` from the repository root, one run at a time | Nothing runs the suite unless a person does, so a later edit to `server.js` can break the response contract unnoticed | Low | — | No |

A dash marks work outside the plan, which does not count toward completion.

# 4. Divergences


| Plan or rule said | Delivered | Why | Action |
|---|---|---|---|
| The suite carries three helpers: `portIsFree`, `httpGet` and `waitForReady` (§0.5.3, §0.5.4, §0.8.4) | Four module-scope functions: a fourth, `hasExited()`, decides whether the spawned child has finished (`test/good-evening.test.js:29`), and the readiness wait, the teardown hook and the startup case all use it | A child killed by a signal keeps `exitCode` null and sets `signalCode`, so the earlier tests keyed on the exit code alone missed it: the readiness wait polled to its deadline and the teardown awaited an event that had already fired | Accept at review; no decision is forced and the endpoints' behaviour is unchanged |
| `httpGet(urlPath)` (§0.5.4) | `httpGet(urlPath, timeoutMs = READY_TIMEOUT_MS)` (`test/good-evening.test.js:44`), with the readiness poll passing the budget that is left (`test/good-evening.test.js:84`) | With a fixed 5-second timeout on every request, an attempt started just before the deadline could settle up to 5 seconds after it, so the 5-second bound was not strict | Accept at review; the single-argument call the plan describes still works |
| The startup case asserts `child.exitCode === null`, empty stderr and the readiness line (§0.5.2.4 case A) | The case also asserts `child.signalCode === null`, and both of its failure messages carry the captured stderr (`test/good-evening.test.js:189`) | Same gap: a child killed by a signal leaves `exitCode` null, so the case could pass while the server was dead | Accept at review; it widens the case in the direction requirement R4 asks for |
| The `before` hook checks the port, spawns the server, collects its output and waits for readiness; the `after` hook terminates it, awaits the exit and asserts the port is free (§0.5.4) | `before` also registers an `'error'` listener on the child (`test/good-evening.test.js:126`) and `after` returns early when no server was spawned (`test/good-evening.test.js:142`) | A spawn that fails reports its cause only through `'error'`; and when the port was already in use nothing was spawned, so the port assertion added a second failure that pointed at a teardown leak that did not exist | Accept at review; holding port 3000 and running the suite now produces the single precondition message |
| The plan records the runtime as Node.js v22.23.5 with npm 11.21.3 (§0.2.3, §0.7.2) | Every run used Node.js v22.24.0 with npm 10.9.9; no file in the repository names a version | The plan recorded the version present when it was written; nothing pins the runtime, so the work ran on the runtime the machine provided | None needed: no file pins or states a version |

# 5. Run It


Install Node.js 20 or newer; the commands below were run on Node.js v22.24.0 with npm 10.9.9. Nothing else is needed: `package.json` declares no dependencies, there is no `node_modules` directory and there is no build step.

No environment variable has to be set. No file in the repository reads `process.env`, so nothing in the build, the suite or the server is configured through the environment.

Run these from the repository root, in this order:

```
node --version
node --check server.js
node --check test/good-evening.test.js
node --test
```

`node --version` should report v20 or newer. Both `node --check` commands print nothing and exit 0. `node --test` exits 0 and reports `# suites 3`, `# tests 5`, `# pass 5`, `# fail 0` in about 0.2 s.

Two conditions apply to `node --test`. Port 3000 on 127.0.0.1 must be free and only one run may happen at a time, because `server.js` binds that literal port; if something else holds it the run exits 1 with `precondition failed: 127.0.0.1:3000 is already in use` before any test runs. And the directory form fails: since Node.js 21 the runner reads a positional argument as a glob, so `node --test test/` exits 1 with `Cannot find module`; use the bare `node --test` or the quoted glob below. `npm test` is the placeholder script the manifest ships with and always exits 1 — do not use it as the gate.

To run one case, or to name the file explicitly:

```
node --test "test/**/*.test.js"
node --test --test-name-pattern "Good evening"
```

To watch the server answer, start it in one terminal and use a second for the requests:

```
node server.js
curl.exe -s -i http://127.0.0.1:3000/good-evening
curl.exe -s -i http://127.0.0.1:3000/hello-world
```

The server prints `Server running at http://127.0.0.1:3000/` and stays in the foreground until stopped with Ctrl+C. `/good-evening` answers `HTTP/1.1 200 OK`, `Content-Type: text/plain`, `Content-Length: 12` and the body `Good evening` with no trailing newline; `/hello-world` answers the same status and media type with `Content-Length: 14` and the body `Hello, World!` followed by a newline. Ask for `127.0.0.1` rather than `localhost`: the server binds the IPv4 address only, and on some hosts `localhost` resolves to `::1` first. Stop the server before running the suite again, and confirm nothing is listening on port 3000.

The checkout also carries an untracked `blitzy/screenshots` directory holding three PNG files left by a visual check of the running server. They are in no commit and are not part of the change.

