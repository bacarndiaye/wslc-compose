# host-gateway example

A client container reaches a sibling's **published** port through
`host.docker.internal:18080`, as it would with Docker.

```console
cd examples/host-gateway
wslc compose up -d
wslc compose exec client wget -qO- http://host.docker.internal:18080   # -> hello-from-api
wslc compose down                                                       # also removes any fallback iptables chains
```

`host.docker.internal` is the Windows host, as on Docker Desktop: on wslc ≥ 3.0.5 it is the
address of WSLC's host loopback relay (`host.wslc.internal`), which also reaches services
running on Windows, even those listening only on `127.0.0.1`:

```console
wslc compose exec client sh -c 'nc host.docker.internal 5432 </dev/null && echo reachable'
```

Without that relay (older wslc, or `session.hostLoopback: none`), `host-gateway` falls back to
the network gateway plus iptables rules in the session, verified below on wslc 3.0.3.0. The
same request to the network gateway (`172.31.50.1:18080`) without those rules is refused:
wslc publishes the port on Windows, not on the bridge.

## What was verified

wslc 3.0.5.0, host loopback relay (default):

| Check | Result |
|---|---|
| client → `host.docker.internal:18080` | `hello-from-api` |
| client → a Windows service listening on `127.0.0.1` only | answered |
| `/etc/hosts` entry | `169.254.73.254 host.docker.internal` |
| session iptables | no `WCG*` chain created |
| `up` run twice | "up-to-date", single `/etc/hosts` entry |

wslc 3.0.3.0, bridge gateway fallback:

| Check | Result |
|---|---|
| client → `host.docker.internal:18080` | `hello-from-api` |
| same request with no host-gateway rules (control) | `Connection refused` |
| `up` run twice | "up-to-date", iptables rules byte-identical |
| `up --force-recreate api` | DNAT target follows the new container IP, request still works |
| `stop api` / `start api` | rules refreshed, request still works |
| `down` | all `WCG*` chains and jumps removed from the session |

Inspect the rules inside the session (admin or not, same elevation as your containers):

```console
wslc system session run sh -c 'iptables -t nat -S | grep WCG; iptables -S | grep WCG'
```
