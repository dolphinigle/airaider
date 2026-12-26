"""Google Drive for the archive: Archives/airaider in the owner's Drive, through rclone (D-1103 point 2644).

The sign-in is gcloud's own, kept apart from the machine's normal gcloud (~/.config/airaider/gcloud-drive); rclone gets a fresh
one-hour token for every run and is tied to the Archives folder. ~/.config/airaider/drive.json holds the account, the Google project
the calls count on and the folder's id. Signed out: the message below says what to run; nothing else is needed.
"""
import json, os, subprocess, tempfile, time
from pathlib import Path

HOME = Path.home() / '.config/airaider'; BASE = 'airaider'
LOGIN = 'CLOUDSDK_CONFIG=~/.config/airaider/gcloud-drive gcloud auth login dolphinigle@gmail.com --enable-gdrive-access --brief'
RUN = 45  # minutes one rclone run may start new files; its token lives an hour
FAST = '--drive-pacer-min-sleep 10ms --drive-pacer-burst 200 --transfers 12 --checkers 16 --retries 5 --stats 0'.split()


def rclone(*args, capture=False):
    conf = json.loads((HOME / 'drive.json').read_text())
    t = subprocess.run(['gcloud', 'auth', 'print-access-token', f"--account={conf['account']}"], capture_output=True, text=True,
                       env={**os.environ, 'CLOUDSDK_CONFIG': str(HOME / 'gcloud-drive')})
    if t.returncode: raise SystemExit(f'Signed out of Google Drive. The owner runs this, and picks {conf["account"]} in the browser:\n  {LOGIN}')
    token = {'access_token': t.stdout.strip(), 'token_type': 'Bearer', 'expiry': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(time.time() + 3500))}
    env = {**os.environ, 'RCLONE_CONFIG_ARCH_TYPE': 'drive', 'RCLONE_CONFIG_ARCH_SCOPE': 'drive', 'RCLONE_CONFIG_ARCH_ROOT_FOLDER_ID': conf['archives_folder'],
           'RCLONE_CONFIG_ARCH_TOKEN': json.dumps(token)}
    r = subprocess.run([str(Path.home() / '.local/bin/rclone'), '--config', '/dev/null', '--header', f"X-Goog-User-Project: {conf['project']}", *args],
                       env=env, capture_output=True, text=True)
    if r.returncode not in (0, 3, 10): print('  rclone:', *[l for l in r.stderr.splitlines() if 'shared Google Drive' not in l][-3:], sep='\n  ', flush=True)
    return r


def copy(paths, source, target, tries=12):
    """Copy the named files (paths under source); a file that is already there and equal is skipped. Keeps going past the token's hour."""
    if not paths: return
    with tempfile.NamedTemporaryFile('w', suffix='.txt') as f:
        f.write('\n'.join(paths) + '\n'); f.flush(); bad = 0
        while True:
            code = rclone('copy', str(source), str(target), '--files-from-raw', f.name, '--max-duration', f'{RUN}m', '--cutoff-mode', 'soft', *FAST).returncode
            if code == 0: return
            if code != 10: bad += 1; time.sleep(min(60 * bad, 900))  # 10 = the time was up, simply go on
            if bad >= tries: raise RuntimeError(f'{target}: {tries} tries failed')


def listing(folder):
    """{path: (sha256, size)} of everything in a folder of the archive, as Google computed it from what it holds."""
    r = rclone('lsjson', '-R', '--files-only', '--hash', '--fast-list', f'arch:{BASE}/{folder}')
    if r.returncode == 3: return {}  # no such folder yet
    if r.returncode: raise RuntimeError(f'Google Drive could not list {folder}')
    return {f['Path']: (f.get('Hashes', {}).get('sha256'), f['Size']) for f in json.loads(r.stdout)}


def send(files, source, name):
    """files: [(path, sha256, size)]. Copy them into the set's folder and compare every one with what Google holds."""
    for again in range(3):
        copy([p for p, *_ in files], source, f'arch:{BASE}/{name}'); there = listing(name)
        files = [f for f in files if there.get(f[0]) != (f[1], f[2])]
        if not files: return
        print(f'  {len(files)} not equal on Drive yet, again', flush=True)
    raise RuntimeError(f'{name}: {len(files)} files differ on Drive, e.g. {files[0][0]}. Nothing was removed.')
