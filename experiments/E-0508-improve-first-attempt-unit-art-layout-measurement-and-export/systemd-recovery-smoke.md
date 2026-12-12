# Real user-manager restart smoke

The disposable unit used the committed continuation service definition's restart settings. Its executable was a local dummy that wrote its invocation ID and exited 75 on the first run, then wrote success with counter 2 and exited 0. The unit was transient and provider calls totalled zero.

| Invocation ID | Exit |
| --- | ---: |
| `1dcd288c377d4b9eb053597d8bf3d1de` | 75 |
| `f25785baf701426c8c2b0fa78e8b1913` | 0 |

The user manager was observed in `activating/auto-restart` with `Restart=on-failure`, `RestartUSec=1min`, `StartLimitIntervalUSec=0` and `KillMode=mixed`. It scheduled restart counter 1 at 60.102 seconds after the first process exit. The two attempts were 60.225 seconds apart. The manager's final result and process status were success and 0, and cleanup left the transient unit inactive and unloaded.

The first fixture's final journal assertion expected a success message this manager omits for the transient unit. The manager status, exact two journal starts, restart counter and dummy exit evidence independently checked the run. The fixture now asserts the recorded manager messages. One real run was made.

The exact result is raw/systemd-recovery-smoke-v1/result.json, SHA-256 `570606d9313dbfab12994f0e9527e0b587ce0b2b420d818ce643affe7b9b04d8`. Reproduce with `python3 check-systemd-recovery.py raw/systemd-recovery-smoke-NEXT`.
