# Changelog

## 0.7.2 — 2026-12-08

### Fixed
- `extra_hosts: <name>:host-gateway` now points at the Windows host, like on Docker Desktop
  (#76). It uses WSLC's host loopback relay (`host.wslc.internal`, wslc ≥ 3.0.5), so
  containers can reach services running on Windows, even ones bound to `127.0.0.1`, and still
  reach published ports. No iptables rule is installed in the session when the relay is
  there. Without it, the old bridge gateway and published-port rules still apply.

## 0.7.1 — 2026-11-16

### Added
- `build.secrets` (file-backed, short syntax or `source` / `target`) are passed to
  `wslc build --secret id=<target>,type=file,src=<file>`, available since wslc 3.0.5; they
  were rejected with an outdated "no --secret option" error.

### Fixed
- `scripts/bump_version.py` renames the `## Unreleased` section to the new version instead of
  adding an empty section next to it.

## 0.7.0 — 2026-11-16

The shared `config-hash` formula is unchanged. Only services whose effective settings change
are recreated on the next `up`: those of a project with a `compose.override.yaml`, services
relying on `deploy.restart_policy`, and those using a legacy `external: {name: ...}` resource.

### Added
- `COMPOSE_PROFILES` (comma-separated, from the shell or `.env`) enables profiles when no
  `--profile` is given (#60).
- `pull_policy`: `always` pulls on every `up`, `build` always rebuilds, `never` refuses to
  start without a local image, `missing` / `if_not_present` keep the current behaviour;
  `pull` skips `build` and `never` services. `daily` / `weekly` / `every_*` are warned and
  treated as `missing` (#64).
- `build.dockerfile_inline` (written to a private temporary file passed with `-f`) and
  `build.labels` (`-l`) (#65).

### Fixed
- Without `-f` / `COMPOSE_FILE`, `compose.override.yaml` (or `.yml`, `docker-compose.override.*`)
  next to the auto-detected file is overlaid on it, as Docker Compose does (#59). A project
  that already has such a file gets its settings applied, so the next `up` recreates the
  affected containers.
- Service keys (including `build.*` and `deploy.*`) and top-level sections that wslc-compose
  does not read are reported as a warning instead of being dropped silently (#61).
- The legacy service-level `scale: N` sets the number of replicas like `deploy.replicas`;
  distinct values in both are an error, as in Docker Compose (#62).
- Without `restart:`, `deploy.restart_policy.condition` is applied (`any`, the default, →
  `always`; `none` → `no`; `on-failure` is warned as unsupported by wslc) (#63). Such services
  are recreated on the next `up` to get the policy.
- A Git/URL `build.context` is rejected with a clear error instead of being turned into a
  local path; `dockerfile` with `dockerfile_inline` is an error (#65).
- A long-syntax `type: volume` without `source` gets the "anonymous volumes are not
  supported" error instead of `undefined volume None`; a bind mount without `source` is an
  error (#66).
- The legacy `external: {name: x}` of volumes and networks uses `x` as the resource name
  (with a deprecation warning) instead of the key; a list or mapping is no longer accepted as
  a boolean elsewhere (#67).
- `healthcheck.start_interval` (no wslc flag) is reported as ignored; a long-syntax
  `published` port range follows the short-syntax rules instead of being passed as is (#68).
- `include:` accepts a service, network, volume, secret or config defined identically in
  the including and the included file; differing definitions are still a conflict (#58).

## 0.6.0 — 2026-11-09

No container is recreated by the upgrade: the shared `config-hash` is unchanged.

### Added
- `extends:` (same file or `file:`), and the `!reset` / `!override` merge tags, on values,
  services or whole sections (#54).
- Ports `ip::container` (random host port on one address), IPv6 `[::1]:host:container`, and
  long syntax `host_ip` without `published` (#48).
- `env_file` long syntax `{path, required: false}`; Windows and `~` env-file paths (#46).
- `entrypoint: []` / `command: []` clear the image's value; healthcheck options without
  `test` tune the image's healthcheck.
- `.env` and env files: inline comments, `export`, quotes, `${VAR}` references (#47). Env
  files using that syntax reach wslc as a normalized private copy (wslc reads lines
  literally and rejects `export`).
- Long-syntax mount options are translated to wslc's keys (`tmpfs-size`, `tmpfs-mode`,
  `bind-recursive`); unsupported ones are dropped with a warning instead of failing the
  container (#55).
- 100% line and branch coverage, enforced in CI on Linux and Windows.

### Fixed
- No more tracebacks: circular `depends_on`, a wrong `WSLC_COMPOSE_BIN`, invalid YAML,
  `${VAR:?message}`, a Windows-path secret under WSL, `start`/`restart` with a container of a
  removed service now give a one-line error or just work (#41).
- Booleans: interpolated `"false"` is false; YAML is read as 1.2 like Docker Compose (only
  `true`/`false` are booleans, `DEBUG: true` → `true`, `OFF:` stays a key, unquoted `22:22`
  is not the number 1342) (#42).
- `include`: relative paths without `./` resolve against the included file; `.\data` is a
  bind mount (#43).
- `deploy.replicas: 0` starts nothing; `--scale` is validated before anything is created and
  rejects unknown services (#44).
- Healthcheck `CMD` form keeps argument quoting (#45).
- Editing an env file recreates the container, via a new `local-config-hash` label kept
  outside the shared `config-hash`; containers made by older versions are not recreated (#46).
- Nested defaults `${A:-${B}}` are expanded; each `-f` file is interpolated before the
  overlay, so volumes merge on their resolved container path (#47).
- `environment: [FOO]` takes `FOO` from the shell / `.env` (wslc.exe cannot see the WSL
  environment) (#49).
- `logs` shows stopped/crashed containers and reports failures in its exit status (#50).
- `up` no longer waits for an optional dependency that failed to start (#51).
- `exec -T` keeps stdin attached, so piped input works (#52).
- Image presence check handles registry ports and untagged names (`latest`) (#53).
- `ps` CREATED column follows Docker's wording ("About an hour ago", "30 hours ago",
  "2 weeks ago"; no more "1 minutes ago"); `ps -q` prints the name when wslc gives no ID.
- README: the wslc lookup order matches the code (#54).

## 0.5.1 — 2026-11-09

### Changed
- `up` no longer stops at the first container that fails to start (e.g. a host port already
  in use, #38): the other services still start, dependents of the failed service are skipped
  (unless `required: false`), and `up` ends with a summary and exit status 1, like
  `docker compose` and `podman-compose`.

## 0.5.0 — 2026-11-05

### Added
- `depends_on: required: false` (#31): optional dependencies are not pulled in by selection
  and a failing condition only warns. A non-boolean `required` is rejected.
- wslc ≥ 3.0.5 options (#34, validated on 3.0.5.0): `restart: always` → `--restart always`,
  `cap_add` / `cap_drop` → `--cap-add` / `--cap-drop`. Detected from `wslc run --help`;
  older wslc keeps the previous behaviour with a clear warning. Changing them recreates the
  container (reconciled with `inspect`, the shared config hash is unchanged).
- `examples/host-gateway`: the `host.docker.internal:host-gateway` rules were validated end to
  end on a real WSLC session (#28).

### Changed
- `restart: unless-stopped` / `on-failure[:N]` warn that wslc only supports `always` and `no`.
- `install.sh` / `install.ps1` install the PyPI release by default (0.3.3).
- A silent failure of the host-gateway session script now reports its cause and exit code.

### Documentation
- Debian/Ubuntu install (PEP 668, `externally-managed-environment`); `pip install --user`
  removed from the install instructions (#26).
- Install commands pin the latest release; the landing page shows the live version and
  lists the new features.

### CI / tooling
- Test suite also runs on Windows (#35); `install.sh` is tested on a stock Debian (#26).
- `scripts/bump_version.py` + a test keep the version pinned in the docs in sync (#27).

## 0.4.0 — 2026-11-05

### Added
- `depends_on: condition: service_healthy` and `service_completed_successfully` are now
  honored by `up`: dependents are created only once the dependency is healthy / has exited
  with code 0. Fails fast when the dependency is unhealthy, exited, has no healthcheck or
  exited non-zero. New `up --wait-timeout SEC` option.

### Changed
- An unknown `depends_on` condition is now an error instead of a warning.
- `depends_on` on an undefined service is rejected when a condition is given.

### Documentation
- Landing page: new feature cards (healthchecks, multiple files/include, secrets/configs), healthcheck row corrected, version badge.

## 0.3.3 — 2026-11-05

### Changed
- `install.sh` / `install.ps1` now install the latest 0.x release from PyPI by default
  instead of the Git `main` branch. Set `WSLC_COMPOSE_SOURCE=git+https://github.com/bacarndiaye/wslc-compose`
  to get unreleased changes.

## 0.3.2 — 2026-11-05

### Documentation
- PyPI is now the primary installation method: `pipx install "wslc-compose==0.*"` leads the
  README, the landing page and the migration guide, with upgrade commands and the one-line
  installer documented as a fallback (#20).
- README pin example updated to `==0.3.1` (#19); the PyPI project page now shows the
  refreshed README.

## 0.3.1 — 2026-11-03

### Fixed
- `healthcheck` is supported (mapped to wslc `--health-*` options): the misleading
  "healthchecks are not supported … ignoring" warning is gone and the README is corrected.
  Only `depends_on: condition: service_healthy` is still treated as `service_started` (#17).

### Documentation
- Installation from PyPI (`pip install "wslc-compose==0.*"`) in the README, landing page and
  migration guide (#16).

### CI
- Releases are published to PyPI automatically through Trusted Publishing (#15).

## 0.3.0 — 2026-11-03

### Added
- Multiple compose files: repeat `-f`, join paths with `:` (`;` on Windows) or use
  `COMPOSE_FILE`; files are overlaid like `docker compose` (#13, fixes #2).
- Compose `include:` with per-file relative path resolution, nested includes and
  conflict/cycle errors (#10, rework of #7 by @kant2002).
- A file may omit `services` as long as the merged result has one (#13, fixes #3).
- Multi-network orchestration with IPv4 IPAM, static addresses and aliases per endpoint,
  health checks, structured mounts, GPU/stdin/TTY/stop-grace-period mapping, canonical
  `v2:` configuration fingerprint and observed-state reconciliation, and
  `extra_hosts: host-gateway` access to published ports (#9 by @froilson).
- Windows PowerShell installer `install.ps1` (#6 by @kant2002).
- File-backed `secrets`/`configs` validation and documentation (#11, based on #1 by @yrod4adesso).

### Fixed
- WSLc JSON/NDJSON list output, localized Windows tables, UTF-8 output, and `wslc` lookup that
  skips our own wrapper (#5 by @froilson, fixes #4).
- Undefined secret/config references no longer crash with a `KeyError`; a secret and a config
  sharing a key no longer mount each other's file; `build.secrets` is rejected explicitly (#11).
- CI lint is green again with an explicit ruff rule set (#12).
