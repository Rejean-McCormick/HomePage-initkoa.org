from __future__ import annotations

import atexit
import argparse
import logging
from logging.handlers import TimedRotatingFileHandler
from contextlib import contextmanager
import hashlib
import json
import os
import fnmatch
import queue
import re
import shutil
import subprocess
import threading
import tempfile
import traceback
from datetime import datetime
from pathlib import Path
from tkinter import Tk, StringVar, BOTH, END, LEFT, RIGHT, X, Y
from tkinter import messagebox
from tkinter import ttk
from tkinter.scrolledtext import ScrolledText
from urllib.parse import urlparse


MYCODE = Path(r"C:\mycode")
INITKOA_REPO = MYCODE / "HomePage" / "HomePage"
OUTPUT_DIR = INITKOA_REPO / "public" / "context-packs"
MANIFEST_PATH = OUTPUT_DIR / "index.json"
SITEMAP_PATH = OUTPUT_DIR / "sitemap.xml"
CONTEXT_PACK_BASE_URL = "https://initkoa.org/context-packs"
TOOL_TARGET = INITKOA_REPO / "tools" / "context_pack_builder.pyw"
POLICY_TARGET = INITKOA_REPO / "tools" / "context_pack_policy.json"
AI_GENERATOR_SCRIPT = INITKOA_REPO / "scripts" / "generate-ai-assets.mjs"
GENERATED_MD_STATE_PATH = INITKOA_REPO / "public" / ".generated-md-mirrors.json"
AI_ARTIFACT_RELATIVE_PATHS = (
    "public/.generated-md-mirrors.json",
    "public/ai-corpus.txt",
    "public/llms.txt",
    "public/llms-full.txt",
    "public/ai-sitemap.json",
    "public/md-manifest.json",
    "public/md-sitemap.xml",
)

# Roots reconciled against kOA Digital Ecosystem, docs/inventory/repositories.md
# (snapshot 2026-12-29). Public URLs remain independent of local Git remote renames.
REPOS = [
    ("Konnaxion", MYCODE / "Konnaxion" / "Konnaxion"),
    ("kOA-Linux", MYCODE / "kOA-Linux" / "koa-linux"),
    ("UCKK-Moodle", MYCODE / "UCKK" / "uckk-moodle"),
    ("SemantiK_Architect", MYCODE / "SemantiK_Architect" / "SemantiK_Architect"),
    ("science-silk-road-koali", MYCODE / "01-Text_Based_Git" / "Science_Silk_Road" / "science_silk_road"),
    ("partners-for-public-good", MYCODE / "01-Text_Based_Git" / "PPG"),
    ("Projet_ORPHEE-Walk_Straight", MYCODE / "01-Text_Based_Git" / "Orphee(Prison)" / "orphee-walk-straight"),
    ("Orgo", MYCODE / "Orgo" / "Orgo"),
    ("Omni-Wiki-Rejean-King-Klown", MYCODE / "OmniWiki" / "Omni-Wiki-Rejean-King-Klown"),
    ("Ame-Artificielle", MYCODE / "02-Experimental" / "AmeArtificielle" / "Ame-Artificielle"),
    ("king-clown-canon", MYCODE / "01-Text_Based_Git" / "King_Klown" / "king-clown-canon"),
    ("Kristal_Farms", MYCODE / "01-Text_Based_Git" / "Kristal_Farms" / "kristal-farms"),
    ("kristal-framework", MYCODE / "Kristal" / "Kristal-Framework"),
    ("Konnaxion_Capsule_Manager", MYCODE / "Konnaxion" / "Konnaxion_Capsule_Manager"),
    ("Konductor", MYCODE / "Konductor" / "Konductor"),
    ("LevelUpDiag-Koa-Linux", MYCODE / "kOA-Linux" / "LevelUpDiag-Koali"),
    ("Freeze-Vote-Rebuild_Operational-Peace-Framework", MYCODE / "01-Text_Based_Git" / "FreezeVoteRebuild" / "Freeze-Vote-Rebuild_Operational-Peace-Framework"),
    ("Book-Civilizational_Coherence", MYCODE / "01-Text_Based_Git" / "Civilisational_Coherence"),
    ("konnaxion-ashoka-systems-change", MYCODE / "01-Text_Based_Git" / "Ashoka"),
    ("UCKK_Assets", MYCODE / "UCKK" / "UCKK_Assets"),
    ("kOA_Digital_Ecosystem", MYCODE / "kOA_Digital_Ecosystem" / "kOA_Digital_Ecosystem"),
    ("SenTient", MYCODE / "SenTient" / "SenTient"),
    ("VotingMachine", MYCODE / "02-Experimental" / "VotingMachine" / "VotingMachine"),
    ("Power_Dynamics", MYCODE / "01-Text_Based_Git" / "Power_Dynamics" / "power_dynamics"),
]

# Preserve existing public filenames even if a checkout is absent or its origin
# is renamed. Other configured labels already slugify to their published name.
PACK_SLUG_OVERRIDES = {
    "king-clown-canon": "king-klown-canon",
    "partners-for-public-good": "partners-for-public-good-pressure-test-koali",
    "konnaxion-ashoka-systems-change": "konnaxion-ashoka-systems-change-dossier",
}

# Known alternative remote identities (current ecosystem inventory / previous names).
PACK_REMOTE_ALIASES = {
    "koa-linux": {"koa-linux-koali"},
    "uckk-moodle": {"uckk"},
    "king-clown-canon": {"king-clown-canon", "king-klown-canon"},
    "partners-for-public-good": {"partners-for-public-good"},
    "konnaxion-ashoka-systems-change": {"konnaxion-ashoka-systems-change"},
}

COMMIT_MESSAGE = "Update context packs"
BUILDER_VERSION = "2026-09-18.3"

# Packs intentionally retired from this builder. They are removed from public/context-packs
# before the manifest is regenerated so stale files cannot remain published indefinitely.
RETIRED_PACK_FILES = {
    "initkoa-docs-context-pack.txt",
    "k-port-context-pack.txt",
    "xkaliber-context-pack.txt",
    # Standalone wiki packs were retired: their committed Markdown is now merged
    # into the parent project pack, wiki first.
    "king-klown-canon-wiki-context-pack.txt",
    "kristal-farms-wiki-context-pack.txt",
}

# Compatibility aliases for required curated sources whose canonical filename
# was renamed in the repository without changing the corpus policy yet.
# The actual file is included by docs/10-core/**; this only prevents the
# requiredPatterns guard from treating the old filename as missing.
REQUIRED_PATH_ALIASES = {
    "docs/10-core/Kristal_Farms_Reference_Architecture_EN.md":
        "docs/10-core/Kristal_Farms_Project_Reference_Architecture_EN.md",
}

CREATE_NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)

OPERATION_LOCK_PATH = Path(tempfile.gettempdir()) / "initkoa-context-pack-operation.lock"
UNATTENDED = False


class BuilderBusy(RuntimeError):
    pass


@contextmanager
def operation_lock():
    """Serialize GUI and unattended operations without killing processes."""
    OPERATION_LOCK_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OPERATION_LOCK_PATH.open("a+b") as handle:
        handle.seek(0, os.SEEK_END)
        if handle.tell() == 0:
            handle.write(b"0")
            handle.flush()
        handle.seek(0)
        if os.name == "nt":
            import msvcrt
            try:
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            except OSError as exc:
                raise BuilderBusy("Une génération Context Packs est déjà en cours.") from exc
            try:
                yield
            finally:
                handle.seek(0)
                msvcrt.locking(handle.fileno(), msvcrt.LK_UNLCK, 1)
        else:
            import fcntl
            try:
                fcntl.flock(handle.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
            except OSError as exc:
                raise BuilderBusy("Une génération Context Packs est déjà en cours.") from exc
            try:
                yield
            finally:
                fcntl.flock(handle.fileno(), fcntl.LOCK_UN)


@contextmanager
def isolated_site_paths(repo: Path):
    """Temporarily route existing builder functions into a disposable checkout."""
    global UNATTENDED
    relative_paths = {
        "INITKOA_REPO": "",
        "OUTPUT_DIR": "public/context-packs",
        "MANIFEST_PATH": "public/context-packs/index.json",
        "SITEMAP_PATH": "public/context-packs/sitemap.xml",
        "TOOL_TARGET": "tools/context_pack_builder.pyw",
        "POLICY_TARGET": "tools/context_pack_policy.json",
        "AI_GENERATOR_SCRIPT": "scripts/generate-ai-assets.mjs",
        "GENERATED_MD_STATE_PATH": "public/.generated-md-mirrors.json",
    }
    saved = {key: globals()[key] for key in relative_paths}
    previous = UNATTENDED
    try:
        for key, rel in relative_paths.items():
            globals()[key] = repo / rel
        UNATTENDED = True
        yield
    finally:
        globals().update(saved)
        UNATTENDED = previous

# Single-instance state. A newly launched builder may terminate only the PID
# explicitly registered by the previous instance of this exact script path.
# We deliberately do NOT scan all python/pyw processes: a launcher process can
# be the parent of the new instance, and taskkill /T on that parent would kill
# the newly launched builder itself.
INSTANCE_STATE_PATH = Path(tempfile.gettempdir()) / "initkoa-context-pack-builder.instance.json"


def _terminate_process_tree(pid: int) -> bool:
    """Force-stop a previous builder process tree. Returns True when taskkill succeeds."""
    if pid <= 0 or pid == os.getpid():
        return False
    if os.name == "nt":
        result = subprocess.run(
            ["taskkill", "/PID", str(pid), "/T", "/F"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
            errors="replace",
            creationflags=CREATE_NO_WINDOW,
        )
        return result.returncode == 0
    try:
        os.kill(pid, 15)
        return True
    except (OSError, ProcessLookupError):
        return False


def _pid_is_same_builder(pid: int, script_path: Path) -> bool:
    """Verify that PID still belongs to this exact builder script before killing it."""
    if pid <= 0 or pid == os.getpid():
        return False
    if os.name != "nt":
        try:
            os.kill(pid, 0)
            return True
        except OSError:
            return False

    powershell = shutil.which("powershell") or shutil.which("pwsh")
    if not powershell:
        # Safety first: never kill a possibly recycled PID without verification.
        return False

    target = str(script_path.resolve()).replace("'", "''")
    command = (
        f"$p=Get-CimInstance Win32_Process -Filter \"ProcessId = {pid}\" "
        "-ErrorAction SilentlyContinue; "
        "if ($null -eq $p) { exit 3 }; "
        "$cmd=[string]$p.CommandLine; "
        f"$target='{target}'; "
        "if ($cmd.IndexOf($target,[System.StringComparison]::OrdinalIgnoreCase) -ge 0) "
        "{ exit 0 } else { exit 4 }"
    )
    result = subprocess.run(
        [powershell, "-NoProfile", "-NonInteractive", "-Command", command],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=CREATE_NO_WINDOW,
    )
    return result.returncode == 0


def _release_instance_state() -> None:
    """Remove the instance file only when it still belongs to this process."""
    try:
        state = json.loads(INSTANCE_STATE_PATH.read_text(encoding="utf-8"))
        if int(state.get("pid") or -1) == os.getpid():
            INSTANCE_STATE_PATH.unlink(missing_ok=True)
    except (OSError, ValueError, TypeError, json.JSONDecodeError):
        pass


def enforce_single_instance() -> list[int]:
    """Terminate only the previously registered instance of this exact builder."""
    current_pid = os.getpid()
    current_script = Path(__file__).resolve()
    terminated: list[int] = []

    try:
        previous = json.loads(INSTANCE_STATE_PATH.read_text(encoding="utf-8"))
        previous_pid = int(previous.get("pid") or 0)
        previous_script = Path(str(previous.get("script") or "")).resolve()
        same_script = os.path.normcase(str(previous_script)) == os.path.normcase(str(current_script))
        if (
            same_script
            and previous_pid > 0
            and previous_pid != current_pid
            and _pid_is_same_builder(previous_pid, current_script)
            and _terminate_process_tree(previous_pid)
        ):
            terminated.append(previous_pid)
    except (OSError, ValueError, TypeError, json.JSONDecodeError):
        pass

    state = {
        "pid": current_pid,
        "script": str(current_script),
        "startedAt": datetime.now().astimezone().isoformat(),
        "builderVersion": BUILDER_VERSION,
    }
    try:
        INSTANCE_STATE_PATH.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    except OSError:
        pass
    atexit.register(_release_instance_state)
    return terminated


# GitHub owners whose repositories must never be included or synchronized.
# The CSV audit supplied on 2026-08-25 identified MA-Gustave as the owner to exclude.
EXCLUDED_GITHUB_OWNERS = {"ma-gustave"}

# Wiki remotes verified by the supplied github-repos-wikis-clean.csv.
# These are hints/fallbacks only: Sync Wikis still probes GitHub online with git ls-remote,
# so a newly-created or removed wiki is handled correctly at runtime.
VERIFIED_WIKI_REMOTES = {
    str(MYCODE / "02-Experimental" / "AmeArtificielle" / "Ame-Artificielle").casefold(): "https://github.com/Rejean-McCormick/Ame-Artificielle.wiki.git",
    str(MYCODE / "kOA_Digital_Ecosystem" / "kOA_Digital_Ecosystem").casefold(): "https://github.com/Rejean-McCormick/kOA_Digital_Ecosystem.wiki.git",
    str(MYCODE / "kOA-Linux" / "koa-linux").casefold(): "https://github.com/Rejean-McCormick/kOA-Linux.wiki.git",
    str(MYCODE / "Konnaxion" / "Konnaxion").casefold(): "https://github.com/Rejean-McCormick/Konnaxion.wiki.git",
    str(MYCODE / "01-Text_Based_Git" / "Kristal_Farms" / "kristal-farms").casefold(): "https://github.com/Rejean-McCormick/Kristal_Farms.wiki.git",
    str(MYCODE / "01-Text_Based_Git" / "Kristal_Farms" / "kristal-farms-docs").casefold(): "https://github.com/Rejean-McCormick/Kristal_Farms.wiki.git",
    str(MYCODE / "Kristal" / "Kristal-Framework").casefold(): "https://github.com/Rejean-McCormick/kristal-framework.wiki.git",
    str(MYCODE / "Orgo" / "Orgo").casefold(): "https://github.com/Rejean-McCormick/Orgo.wiki.git",
    str(MYCODE / "SemantiK_Architect" / "SemantiK_Architect").casefold(): "https://github.com/Rejean-McCormick/SemantiK_Architect.wiki.git",
    str(MYCODE / "SenTient" / "SenTient").casefold(): "https://github.com/Rejean-McCormick/SenTient.wiki.git",
}


class CommandError(RuntimeError):
    pass


def run_command(args, cwd=None, check=True):
    result = subprocess.run(
        [str(x) for x in args],
        cwd=str(cwd) if cwd else None,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=CREATE_NO_WINDOW,
    )
    if check and result.returncode != 0:
        command = " ".join(str(x) for x in args)
        details = (result.stderr or result.stdout or "").strip()
        raise CommandError(f"{command}\n{details}")
    return result


def git(repo: Path, *args, check=True):
    # Scope Windows line-ending overrides to the disposable site checkout;
    # never change the source repositories' config or the user's checkout.
    config = []
    if UNATTENDED and repo.resolve() == INITKOA_REPO.resolve():
        config = ["-c", "core.autocrlf=false", "-c", "core.eol=lf"]
    return run_command(["git", "-C", repo, *config, *args], check=check)


def is_git_repo(path: Path) -> bool:
    if not path.exists():
        return False
    result = git(path, "rev-parse", "--is-inside-work-tree", check=False)
    if result.returncode != 0 or result.stdout.strip() != "true":
        return False
    # Do not mistake a subfolder of an unrelated checkout for the intended root.
    root = git(path, "rev-parse", "--show-toplevel", check=False)
    return root.returncode == 0 and Path(root.stdout.strip()).resolve() == path.resolve()


def origin_remote_url(repo: Path) -> str | None:
    result = git(repo, "remote", "get-url", "origin", check=False)
    if result.returncode != 0:
        return None
    url = result.stdout.strip()
    return url or None


def github_repo_from_remote(repo: Path, fallback: str) -> str:
    url = origin_remote_url(repo)
    if not url:
        return fallback
    if url.startswith("git@") and ":" in url:
        owner_repo = url.split(":", 1)[1]
    else:
        owner_repo = urlparse(url).path.lstrip("/")
    if owner_repo.endswith(".git"):
        owner_repo = owner_repo[:-4]
    return owner_repo or fallback


def _github_owner_repo_from_url(url: str | None) -> tuple[str, str] | None:
    """Return (owner, repo) for a GitHub HTTPS/SSH remote, otherwise None."""
    if not url:
        return None
    value = url.strip()
    if value.startswith("git@github.com:"):
        owner_repo = value.split(":", 1)[1]
    else:
        parsed = urlparse(value)
        if parsed.hostname not in {"github.com", "www.github.com"}:
            return None
        owner_repo = parsed.path.lstrip("/")
    owner_repo = owner_repo.rstrip("/")
    if owner_repo.endswith(".git"):
        owner_repo = owner_repo[:-4]
    parts = owner_repo.split("/", 1)
    if len(parts) != 2 or not all(parts):
        return None
    return parts[0], parts[1]


def repo_is_excluded(repo: Path) -> bool:
    """Exclude Gustave-owned repos even if they are accidentally added to REPOS later."""
    # Local path guard handles a missing/broken Git origin.
    parts = {part.casefold() for part in repo.parts}
    if "gustave" in parts:
        return True
    parsed = _github_owner_repo_from_url(origin_remote_url(repo)) if repo.exists() else None
    return bool(parsed and parsed[0].casefold() in EXCLUDED_GITHUB_OWNERS)


def _wiki_remote_from_origin(url: str | None) -> str | None:
    if not url:
        return None
    parsed = _github_owner_repo_from_url(url)
    if not parsed:
        return None
    owner, repo_name = parsed
    if owner.casefold() in EXCLUDED_GITHUB_OWNERS:
        return None
    if url.startswith("git@github.com:"):
        return f"git@github.com:{owner}/{repo_name}.wiki.git"
    return f"https://github.com/{owner}/{repo_name}.wiki.git"


def wiki_remote_from_repo(repo: Path) -> str | None:
    """Resolve the wiki Git remote from the real origin, with CSV-verified fallback hints."""
    if repo_is_excluded(repo):
        return None
    derived = _wiki_remote_from_origin(origin_remote_url(repo))
    if derived:
        return derived
    return VERIFIED_WIKI_REMOTES.get(str(repo).casefold())


def _wiki_repo_name_from_remote(remote: str | None) -> str | None:
    """Extract the GitHub repository name without the trailing .wiki suffix."""
    if not remote:
        return None
    parsed = _github_owner_repo_from_url(remote)
    if not parsed:
        return None
    name = parsed[1]
    if name.casefold().endswith(".wiki"):
        name = name[:-5]
    return name or None


def _normalise_repo_name(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", value.casefold())


def wiki_path_for_repo(repo: Path) -> Path:
    """Return the canonical sibling wiki path based on the *GitHub repo name*."""
    remote_name = _wiki_repo_name_from_remote(wiki_remote_from_repo(repo))
    folder_name = f"{remote_name}.wiki" if remote_name else f"{repo.name}.wiki"
    return repo.parent / folder_name


def existing_wiki_path_for_repo(repo: Path) -> Path | None:
    """Find an already-present sibling wiki without renaming, pulling or overwriting it.

    Besides GitHub's canonical ``<repo>.wiki`` name, this recognizes older local
    conventions such as ``<repo>-wiki`` (for example ``koa-linux-wiki``).
    """
    canonical = wiki_path_for_repo(repo)
    candidates = [
        canonical,
        repo.parent / f"{repo.name}.wiki",
        repo.parent / f"{repo.name}-wiki",
        repo.parent / f"{repo.name}_wiki",
    ]
    seen: set[str] = set()
    for candidate in candidates:
        key = str(candidate).casefold()
        if key in seen:
            continue
        seen.add(key)
        if candidate.exists() and candidate.is_dir():
            return candidate

    remote_name = _wiki_repo_name_from_remote(wiki_remote_from_repo(repo)) or repo.name
    wanted = {_normalise_repo_name(remote_name), _normalise_repo_name(repo.name)}
    try:
        siblings = list(repo.parent.iterdir())
    except OSError:
        return None

    for sibling in siblings:
        if not sibling.is_dir() or sibling == repo:
            continue
        name = sibling.name
        base = re.sub(r"(?:\.wiki|-wiki|_wiki)$", "", name, flags=re.IGNORECASE)
        if base == name:
            continue
        if _normalise_repo_name(base) in wanted:
            return sibling
    return None

def _run_git_network(args, cwd=None):
    """Run a non-interactive Git network command used only for optional wikis."""
    env = os.environ.copy()
    env.setdefault("GIT_TERMINAL_PROMPT", "0")
    return subprocess.run(
        [str(x) for x in args],
        cwd=str(cwd) if cwd else None,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=CREATE_NO_WINDOW,
        env=env,
    )


def sync_wiki_for_repo(label: str, repo: Path, log=None) -> dict:
    """Clone a missing wiki beside its repo. Existing local wiki folders are never touched."""
    if repo_is_excluded(repo):
        if log:
            log("    Repo MA-Gustave : exclu")
        return {"label": label, "path": None, "status": "excluded", "changed": False}

    existing = existing_wiki_path_for_repo(repo)
    if existing is not None:
        if log:
            log(f"    Wiki local présent : {existing.name} [conservé, aucun overwrite]")
        return {"label": label, "path": existing, "status": "existing", "changed": False}

    wiki_path = wiki_path_for_repo(repo)
    if not is_git_repo(repo):
        return {"label": label, "path": wiki_path, "status": "repo-unavailable", "changed": False}

    wiki_remote = wiki_remote_from_repo(repo)
    if not wiki_remote:
        return {"label": label, "path": wiki_path, "status": "no-origin", "changed": False}

    # Always query GitHub/Git online. Repositories without a wiki are optional and ignored.
    probe = _run_git_network(["git", "ls-remote", "--exit-code", wiki_remote, "HEAD"])
    if probe.returncode != 0 or not probe.stdout.strip():
        if log:
            log("    Wiki distant : aucun / inaccessible [ignoré]")
        return {"label": label, "path": wiki_path, "status": "missing", "changed": False}

    temp_path = repo.parent / f".{wiki_path.name}.context-pack-clone-tmp"
    if temp_path.exists():
        shutil.rmtree(temp_path, ignore_errors=True)

    clone = _run_git_network(["git", "clone", "--quiet", wiki_remote, temp_path])
    if clone.returncode != 0:
        shutil.rmtree(temp_path, ignore_errors=True)
        if log:
            log("    Wiki distant détecté mais clone impossible [ignoré]")
        return {"label": label, "path": wiki_path, "status": "clone-failed", "changed": False}

    # Never overwrite if any recognized local wiki appeared while cloning.
    appeared = existing_wiki_path_for_repo(repo)
    if appeared is not None:
        shutil.rmtree(temp_path, ignore_errors=True)
        if log:
            log(f"    Wiki local apparu pendant le clone : {appeared.name} [conservé]")
        return {"label": label, "path": appeared, "status": "existing", "changed": False}

    temp_path.rename(wiki_path)
    if log:
        log(f"    Wiki cloné : {wiki_path}")
    return {"label": label, "path": wiki_path, "status": "cloned", "changed": True}

def included_repos():
    """Configured repositories minus explicitly excluded GitHub owners (MA-Gustave)."""
    return [(label, repo) for label, repo in REPOS if not repo_is_excluded(repo)]


# Some configured sources are container directories rather than Git repositories.
# Keep this builder-level default so an older/stale policy cannot accidentally make
# the King_Klown parent folder go through the Git guard again. The policy may still
# state sourceMode=directory explicitly; both mechanisms intentionally agree.
DIRECTORY_SOURCE_LABELS = {"power_dynamics"}


def source_mode_for(label: str, repo_policy: dict | None = None) -> str:
    repo_policy = repo_policy or {}
    default = "directory" if label.casefold() in DIRECTORY_SOURCE_LABELS else "git"
    return str(repo_policy.get("sourceMode") or default).strip().lower()


def sync_all_wikis(log, policy: dict | None = None):
    results = []
    active = included_repos()
    excluded_count = len(REPOS) - len(active)
    if policy is None:
        policy = load_context_pack_policy()
    log("SYNC WIKIS (query Git en ligne; clone seulement si absent localement)")
    if excluded_count:
        log(f"Repos MA-Gustave exclus : {excluded_count}")
    for index, (label, repo) in enumerate(active, 1):
        log(f"[{index}/{len(active)}] {label}")
        try:
            repo_policy = _policy_repo_entry(policy, label, label)
            source_mode = source_mode_for(label, repo_policy)
            if source_mode == "directory":
                log("    Source locale non-Git : sync wiki automatique ignorée")
                results.append({"label": label, "path": None, "status": "directory-source", "changed": False})
                continue
            results.append(sync_wiki_for_repo(label, repo, log))
        except Exception as exc:
            # Wiki support is optional: never block Context Pack generation.
            results.append({"label": label, "path": wiki_path_for_repo(repo), "status": "error", "changed": False, "error": str(exc)})
            log(f"    Wiki : erreur ignorée : {exc}")
    cloned = sum(1 for r in results if r.get("status") == "cloned")
    existing = sum(1 for r in results if r.get("status") == "existing")
    log(f"Wikis : {cloned} cloné(s), {existing} déjà présent(s); absents distants ignorés.")
    return results


def current_commit(repo: Path) -> str:
    result = git(repo, "rev-parse", "HEAD", check=False)
    return result.stdout.strip() if result.returncode == 0 else "unknown"


def markdown_dirty(repo: Path) -> bool:
    result = git(
        repo,
        "status",
        "--porcelain",
        "--untracked-files=normal",
        "--",
        ":(glob)**/*.md",
        check=False,
    )
    return bool(result.stdout.strip())


def git_tracked_files(repo: Path, patterns: list[str] | None = None) -> list[Path]:
    """Return committed files, optionally restricted by policy globs."""
    result = subprocess.run(
        ["git", "-C", str(repo), "ls-files", "-z", "--cached"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        creationflags=CREATE_NO_WINDOW,
    )
    if result.returncode != 0:
        err = result.stderr.decode("utf-8", errors="replace").strip()
        raise CommandError(f"Impossible de lister les fichiers suivis dans {repo}\n{err}")
    raw_paths = [x.decode("utf-8", errors="surrogateescape") for x in result.stdout.split(b"\0") if x]
    relative_paths = sorted(set(raw_paths), key=lambda s: (s.lower(), s))
    if patterns:
        relative_paths = [
            rel for rel in relative_paths
            if any(_matches_policy_pattern(rel, pattern) for pattern in patterns)
        ]
    return [repo / Path(rel) for rel in relative_paths if (repo / Path(rel)).is_file()]


def git_markdown_files(repo: Path) -> list[Path]:
    """Return committed Markdown only for default public Context Pack builds."""
    return [path for path in git_tracked_files(repo) if path.suffix.casefold() == ".md"]


def _looks_like_text_file(path: Path) -> bool:
    """Best-effort binary guard for selectionMode=alltext.

    Context packs are UTF-8 text artifacts, so binary Git assets cannot be embedded
    meaningfully. We keep every tracked file that looks textual, including files
    without an extension, and ignore obvious binary payloads.
    """
    try:
        sample = path.read_bytes()[:65536]
    except OSError:
        return False
    if not sample:
        return True
    if b"\x00" in sample:
        return False
    control = sum(1 for byte in sample if byte < 32 and byte not in {9, 10, 12, 13})
    return control / len(sample) < 0.02


def git_all_text_files(repo: Path) -> tuple[list[Path], list[Path]]:
    """Return all committed text-like files and the binary files skipped."""
    tracked = git_tracked_files(repo)
    text_files: list[Path] = []
    binary_files: list[Path] = []
    for path in tracked:
        (text_files if _looks_like_text_file(path) else binary_files).append(path)
    return text_files, binary_files


DIRECTORY_SKIP_NAMES = {".git", "node_modules"}
REPARSE_POINT_ATTRIBUTE = 0x0400


def _is_link_or_reparse(path: Path) -> bool:
    """Return True for symlinks and Windows junction/reparse-point directories."""
    try:
        if path.is_symlink():
            return True
        is_junction = getattr(path, "is_junction", None)
        if callable(is_junction) and is_junction():
            return True
        attrs = getattr(os.stat(path, follow_symlinks=False), "st_file_attributes", 0)
        return bool(attrs & REPARSE_POINT_ATTRIBUTE)
    except OSError:
        # An unreadable directory is safer to prune than to recurse into.
        return True


def directory_files(root: Path, patterns: list[str] | None = None) -> list[Path]:
    """Return regular files from a plain local directory safely.

    Git metadata, node_modules, symlinks and Windows junction/reparse points are
    pruned before descent. This prevents recursive npm/file: links from walking
    back into the repository indefinitely.
    """
    files: list[Path] = []
    for current_root, dirnames, filenames in os.walk(root, followlinks=False):
        current = Path(current_root)
        kept_dirs: list[str] = []
        for name in dirnames:
            if name.casefold() in DIRECTORY_SKIP_NAMES:
                continue
            child = current / name
            if _is_link_or_reparse(child):
                continue
            kept_dirs.append(name)
        dirnames[:] = kept_dirs

        for filename in filenames:
            path = current / filename
            if path.is_symlink() or not path.is_file():
                continue
            rel = path.relative_to(root).as_posix()
            if patterns and not any(_matches_policy_pattern(rel, pattern) for pattern in patterns):
                continue
            files.append(path)
    return sorted(files, key=lambda path: (path.relative_to(root).as_posix().casefold(), path.relative_to(root).as_posix()))


def directory_markdown_files(root: Path) -> list[Path]:
    return [path for path in directory_files(root) if path.suffix.casefold() == ".md"]


def directory_all_text_files(root: Path) -> tuple[list[Path], list[Path]]:
    files = directory_files(root)
    text_files: list[Path] = []
    binary_files: list[Path] = []
    for path in files:
        (text_files if _looks_like_text_file(path) else binary_files).append(path)
    return text_files, binary_files


def _chunk_git_pathspecs(relative_paths: list[str], max_chars: int = 7000, max_items: int = 80):
    """Yield pathspec chunks small enough for Windows CreateProcess command lines."""
    chunk: list[str] = []
    chars = 0
    for rel in relative_paths:
        cost = len(rel) + 3  # quoting/separator headroom
        if chunk and (len(chunk) >= max_items or chars + cost > max_chars):
            yield chunk
            chunk = []
            chars = 0
        chunk.append(rel)
        chars += cost
    if chunk:
        yield chunk


def selected_files_dirty(repo: Path, files: list[Path]) -> bool:
    """Return True when any selected committed source file differs from HEAD.

    Do not pass hundreds of selected files in a single ``git status`` invocation:
    on Windows that can raise WinError 206 once the command line becomes too long.
    """
    if not files:
        return False
    relative = sorted({path.relative_to(repo).as_posix() for path in files}, key=lambda s: (s.casefold(), s))
    for chunk in _chunk_git_pathspecs(relative):
        result = git(repo, "status", "--porcelain", "--untracked-files=no", "--", *chunk, check=False)
        if result.returncode != 0:
            details = (result.stderr or result.stdout or "").strip()
            raise CommandError(f"Impossible de vérifier l'état Git des sources sélectionnées dans {repo}\n{details}")
        if result.stdout.strip():
            return True
    return False


def markdown_files_in_folder(folder: Path) -> list[Path]:
    """List Markdown from a Git checkout, or recursively from a plain local wiki folder."""
    if not folder.exists() or not folder.is_dir():
        return []
    if is_git_repo(folder):
        return git_markdown_files(folder)
    files = [p for p in folder.rglob("*.md") if p.is_file() and ".git" not in p.parts]
    return sorted(files, key=lambda p: (p.relative_to(folder).as_posix().lower(), p.relative_to(folder).as_posix()))


def load_context_pack_policy() -> dict:
    if not POLICY_TARGET.exists():
        raise FileNotFoundError(f"Politique Context Pack absente : {POLICY_TARGET}")
    try:
        policy = json.loads(POLICY_TARGET.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"Politique Context Pack invalide : {exc}") from exc
    if policy.get("schemaVersion") != 1:
        raise RuntimeError(f"schemaVersion de politique non supportée : {policy.get('schemaVersion')}")
    if not str(policy.get("policyVersion") or "").strip():
        raise RuntimeError("policyVersion manquante dans context_pack_policy.json")
    return policy


def _policy_repo_entry(policy: dict, label: str, remote_name: str) -> dict:
    repositories = policy.get("repositories") or {}
    wanted = {label.casefold(), remote_name.casefold(), remote_name.split("/")[-1].casefold()}
    merged: dict = {}
    merged_rules: list[dict] = []
    for key, value in repositories.items():
        if str(key).casefold() not in wanted or not isinstance(value, dict):
            continue
        merged.update({k: v for k, v in value.items() if k != "rules"})
        if isinstance(value.get("rules"), list):
            merged_rules.extend(x for x in value["rules"] if isinstance(x, dict))
    if merged_rules:
        merged["rules"] = merged_rules
    return merged


def _matches_policy_pattern(rel: str, pattern: str) -> bool:
    rel_norm = rel.replace("\\", "/").casefold()
    pattern_norm = str(pattern or "").replace("\\", "/").casefold()
    return bool(pattern_norm) and fnmatch.fnmatchcase(rel_norm, pattern_norm)


def classify_policy_path(policy: dict, repo_policy: dict, rel: str) -> tuple[str, bool, str, str]:
    build_policy = policy.get("publicBuild") or {}

    for pattern in policy.get("globalExclusions") or []:
        if _matches_policy_pattern(rel, pattern):
            return "historical", False, f"global:{pattern}", "knowledge"

    # Conservative defaults: content is reference material unless a repository
    # explicitly promotes it to canonical. This avoids accidental authority.
    authority = str(
        repo_policy.get("defaultAuthority")
        or build_policy.get("defaultAuthority")
        or "reference"
    ).strip().lower() or "reference"
    content_role = str(
        repo_policy.get("defaultContentRole")
        or build_policy.get("defaultContentRole")
        or "knowledge"
    ).strip().lower() or "knowledge"

    rel_norm = rel.replace("\\", "/").casefold()
    reason = "default"
    if rel_norm.startswith("wiki/"):
        authority = str(
            repo_policy.get("wikiAuthority")
            or build_policy.get("wikiAuthority")
            or authority
        ).strip().lower() or authority
        content_role = str(
            repo_policy.get("wikiContentRole")
            or build_policy.get("wikiContentRole")
            or "navigation"
        ).strip().lower() or "navigation"
        reason = "wiki-default"

    included_authorities = {
        str(x).strip().lower()
        for x in (build_policy.get("includedAuthorities") or ["canonical", "reference"])
        if str(x).strip()
    }
    include = authority in included_authorities

    for rule in repo_policy.get("rules") or []:
        pattern = rule.get("pattern")
        if not pattern or not _matches_policy_pattern(rel, pattern):
            continue

        authority_changed = "authority" in rule and str(rule.get("authority") or "").strip()
        if authority_changed:
            authority = str(rule.get("authority")).strip().lower() or authority
        if "contentRole" in rule and str(rule.get("contentRole") or "").strip():
            content_role = str(rule.get("contentRole")).strip().lower() or content_role

        # A role-only rule must not accidentally re-enable a file excluded by an
        # earlier rule. Recompute inclusion only when authority changes.
        if "include" in rule:
            include = bool(rule.get("include"))
        elif authority_changed:
            include = authority in included_authorities
        reason = f"repo:{pattern}"

    return authority, include, reason, content_role


def slugify(value: str) -> str:
    repo_name = value.rstrip("/").split("/")[-1].removesuffix(".git")
    return re.sub(r"[^A-Za-z0-9]+", "-", repo_name).strip("-").lower() or "context"


def read_source_text(path: Path) -> str:
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        text = raw.decode("utf-8-sig")
    else:
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            text = raw.decode("cp1252", errors="replace")
    return text.replace("\r\n", "\n").replace("\r", "\n").rstrip() + "\n"


_withdrawn_name = re.compile("ariane", re.IGNORECASE)


def _publication_json(value):
    """Omit withdrawn entries from public projections, leaving the source intact."""
    if isinstance(value, list):
        return [
            _publication_json(item) for item in value
            if not (isinstance(item, str) and _withdrawn_name.search(item))
            and not (isinstance(item, dict) and any(
                isinstance(field, str) and _withdrawn_name.search(field)
                for key, field in item.items()
                if key in ("id", "path", "doc_id", "term_id", "left_term_id", "right_term_id",
                           "integration_id", "capability_id", "subsystem_id", "component_id")
            ))
        ]
    if isinstance(value, dict):
        return {
            key: _publication_json(item) for key, item in value.items()
            if not _withdrawn_name.search(key)
        }
    if isinstance(value, str):
        value = value.replace("Ariane local navigation, and ", "and ")
        value = value.replace("Ariane local navigation works", "Local navigation works")
        value = value.replace("Gamma, external Ariane voice, or ", "Gamma, or ")
        value = value.replace("Core local operation and non-voice Ariane navigation continue", "Core local operation continues")
        if _withdrawn_name.search(value):
            return "[Excluded from publication]"
    return value


def publication_text(rel: str, content: str) -> str | None:
    """Apply the public corpus scope before hashing, deduplication and indexing."""
    if _withdrawn_name.search(rel):
        return None
    if not _withdrawn_name.search(content):
        return content
    if rel.endswith(".json"):
        return json.dumps(_publication_json(json.loads(content)), ensure_ascii=False, indent=2) + "\n"

    content = re.sub(r"(?ims)^#{1,6}\s+ariane\b.*?(?=^#{1,6}\s|\Z)", "", content)
    content = content.replace("Eight declared non-Wiki identities (Ariane, ", "Seven declared non-Wiki identities (")
    content = content.replace(" Ariane reste indépendante.", "")
    content = content.replace("Ariane numérise", "Une artiste numérise")
    content = content.replace("Ariane — artiste ou médiatrice culturelle", "Artiste ou médiatrice culturelle")
    content = content.replace("Ariane's full navigation model, ", "")
    content = content.replace("Ariane, ", "").replace(", Ariane |", " |")
    if "4. Ariane exposes actions" in content:
        content = content.replace("5. Konnaxion distributes", "4. Konnaxion distributes")
        content = content.replace("6. kOA-Linux activates", "5. kOA-Linux activates")
    lines = [line for line in content.splitlines() if not _withdrawn_name.search(line)]
    return "\n".join(lines).rstrip() + "\n"


def existing_pack_hash(path: Path):
    if not path.exists():
        return None
    try:
        with path.open("r", encoding="utf-8", errors="replace") as f:
            for _ in range(30):
                line = f.readline()
                if not line:
                    break
                if line.startswith("content_sha256:"):
                    return line.split(":", 1)[1].strip()
    except OSError:
        return None
    return None


def pack_filename(label: str) -> str:
    return f"{PACK_SLUG_OVERRIDES.get(label.casefold(), slugify(label))}-context-pack.txt"


def make_pack(label: str, repo: Path, policy: dict | None = None):
    if not repo.exists():
        raise FileNotFoundError(f"Dossier absent : {repo}")

    policy = policy or load_context_pack_policy()
    policy_version = str(policy["policyVersion"])
    build_policy = policy.get("publicBuild") or {}
    require_clean = bool(build_policy.get("requireCleanMarkdown", True))

    # Policy lookup must happen before the Git guard because some configured
    # sources are intentionally plain local directories rather than repositories.
    preliminary_policy = _policy_repo_entry(policy, label, label)
    source_mode = source_mode_for(label, preliminary_policy)
    if source_mode not in {"git", "directory"}:
        raise RuntimeError(f"sourceMode non supporté pour {label} : {source_mode}")

    repo_is_git = is_git_repo(repo)
    if source_mode == "git" and not repo_is_git:
        raise RuntimeError(f"Ce dossier n'est pas un repo Git : {repo}")

    remote_name = github_repo_from_remote(repo, label) if repo_is_git else label
    repo_policy = _policy_repo_entry(policy, label, remote_name)
    source_mode = source_mode_for(label, repo_policy)
    # A directory exception permits an offline folder snapshot, but if that
    # source is now a real Git checkout, use the stricter committed Git guard.
    if source_mode == "directory" and repo_is_git:
        source_mode = "git"
    if repo_is_git:
        allowed_slugs = {
            pack_slug_from_filename(pack_filename(label)),
            slugify(label),
            *PACK_REMOTE_ALIASES.get(label.casefold(), set()),
        }
        if slugify(remote_name) not in allowed_slugs:
            raise RuntimeError(f"Origine Git inattendue pour {label} : {remote_name}")
    selection_mode = str(repo_policy.get("selectionMode") or "markdown").strip().lower()
    if selection_mode not in {"markdown", "curated", "alltext"}:
        raise RuntimeError(f"selectionMode non supporté pour {label} : {selection_mode}")

    source_head = current_commit(repo) if repo_is_git else None
    commit = source_head if source_mode == "git" else "local-directory"
    warnings: list[str] = []
    if source_mode == "directory" and bool(build_policy.get("committedOnly", True)):
        warnings.append("Source en mode dossier : committedOnly n'est pas applicable; état du filesystem utilisé.")

    skipped_binary_files: list[Path] = []
    if selection_mode == "curated":
        include_patterns = [str(x) for x in repo_policy.get("includePatterns") or [] if str(x).strip()]
        if not include_patterns:
            raise RuntimeError(f"includePatterns requis pour selectionMode=curated ({label})")
        repo_source_files = (
            git_tracked_files(repo, include_patterns)
            if source_mode == "git"
            else directory_files(repo, include_patterns)
        )
        required_patterns = [str(x) for x in repo_policy.get("requiredPatterns") or [] if str(x).strip()]
        selected_rels = [path.relative_to(repo).as_posix() for path in repo_source_files]
        missing_required = []
        aliased_required = []
        for pattern in required_patterns:
            if any(_matches_policy_pattern(rel, pattern) for rel in selected_rels):
                continue
            alias = REQUIRED_PATH_ALIASES.get(pattern)
            if alias and any(_matches_policy_pattern(rel, alias) for rel in selected_rels):
                aliased_required.append(f"{pattern} -> {alias}")
                continue
            missing_required.append(pattern)
        if aliased_required:
            warnings.append("Sources curated renommées acceptées : " + "; ".join(aliased_required))
        if missing_required:
            raise RuntimeError("Sources curated requises absentes : " + ", ".join(missing_required))
        dirty = selected_files_dirty(repo, repo_source_files) if source_mode == "git" else False
    elif selection_mode == "alltext":
        repo_source_files, skipped_binary_files = (
            git_all_text_files(repo) if source_mode == "git" else directory_all_text_files(repo)
        )
        dirty = selected_files_dirty(repo, repo_source_files) if source_mode == "git" else False
        if skipped_binary_files:
            warnings.append(f"Fichiers binaires ignorés : {len(skipped_binary_files)}")
    else:
        repo_source_files = git_markdown_files(repo) if source_mode == "git" else directory_markdown_files(repo)
        dirty = markdown_dirty(repo) if source_mode == "git" else False

    if require_clean and dirty:
        if selection_mode == "curated":
            raise RuntimeError("Working tree curated dirty : commit/stash requis avant un build public.")
        if selection_mode == "alltext":
            raise RuntimeError("Working tree alltext dirty : commit/stash requis avant un build public.")
        raise RuntimeError("Working tree Markdown dirty : commit/stash requis avant un build public.")

    wiki_path = existing_wiki_path_for_repo(repo) or wiki_path_for_repo(repo)
    # Unified project packs: committed wiki Markdown is merged before repository
    # documentation for both normal Markdown and curated repositories. Curated
    # selection still applies to the repo side only; the wiki remains the
    # orientation/context layer. alltext stays unchanged unless explicitly
    # supported later.
    include_wiki = bool(repo_policy.get("includeWiki", True)) and selection_mode in {"markdown", "curated"}
    wiki_is_git = is_git_repo(wiki_path)
    wiki_dirty = markdown_dirty(wiki_path) if (include_wiki and wiki_is_git) else False
    if require_clean and wiki_dirty:
        raise RuntimeError(f"Wiki Markdown dirty : {wiki_path}")

    if include_wiki and wiki_path.exists() and not wiki_is_git:
        plain_mode = str(build_policy.get("plainWikiMode") or "ignore").lower()
        if plain_mode == "error":
            raise RuntimeError(f"Wiki local non-Git interdit pour un build public : {wiki_path}")
        wiki_source_files: list[Path] = []
        warnings.append(f"Wiki non-Git ignoré : {wiki_path}")
    elif include_wiki:
        wiki_source_files = git_markdown_files(wiki_path) if wiki_is_git else []
    else:
        wiki_source_files = []

    wiki_commit = current_commit(wiki_path) if (include_wiki and wiki_is_git) else (
        "excluded-by-policy" if wiki_path.exists() and not include_wiki else
        ("ignored-non-git" if wiki_path.exists() else "none")
    )

    candidates: list[tuple[str, Path, str]] = []
    for path in repo_source_files:
        candidates.append((path.relative_to(repo).as_posix(), path, "repo"))
    for path in wiki_source_files:
        candidates.append((f"wiki/{path.relative_to(wiki_path).as_posix()}", path, "wiki"))

    read_first = [str(x) for x in repo_policy.get("readFirst") or [] if str(x).strip()]

    def candidate_sort_key(item: tuple[str, Path, str]):
        rel, _path, source_kind = item
        # In merged Markdown packs, present the wiki first as the orientation/context
        # layer, then the repository documentation. readFirst still controls ordering
        # inside each source group.
        source_priority = 0 if source_kind == "wiki" else 1
        priority = len(read_first)
        for index, pattern in enumerate(read_first):
            if _matches_policy_pattern(rel, pattern):
                priority = index
                break
        return (source_priority, priority, rel.casefold(), rel)

    candidates.sort(key=candidate_sort_key)

    # Directory-mode is an explicit existing policy exception, not a Git
    # commit. Verify that its selected filesystem snapshot remains stable
    # during unattended reads, including additions/deletions.
    def directory_fingerprint(paths):
        entries = []
        for selected in paths:
            info = selected.stat()
            entries.append((selected.relative_to(repo).as_posix(), info.st_size, info.st_mtime_ns))
        return tuple(sorted(entries))

    directory_before = (
        directory_fingerprint(repo_source_files)
        if UNATTENDED and source_mode == "directory" else None
    )

    source_file_count = len(candidates)
    # rel, content, authority, content_role, content_sha256, content_bytes
    file_entries: list[tuple[str, str, str, str, str, int]] = []
    excluded_records: list[tuple[str, str, str]] = []
    for path in skipped_binary_files:
        excluded_records.append((path.relative_to(repo).as_posix(), "binary", "alltext:binary-skipped"))
    duplicate_records: list[tuple[str, str]] = []
    hash_material = bytearray()
    seen_content: dict[str, str] = {}
    authority_counts: dict[str, int] = {}
    content_role_counts: dict[str, int] = {}
    content_bytes = 0
    escaped_sections = 0

    for pack_rel, path, _source_kind in candidates:
        authority, include, reason, content_role = classify_policy_path(policy, repo_policy, pack_rel)
        if not include:
            excluded_records.append((pack_rel, authority, reason))
            continue

        content = publication_text(pack_rel, read_source_text(path))
        if content is None:
            excluded_records.append((pack_rel, authority, "publication scope"))
            continue
        # A nested Context Pack or syntax example can contain the reserved
        # outer FILE marker. Stuff one backslash before each matching line
        # (including existing backslashes), a reversible export-only escape.
        content, escaped = re.subn(r"(?m)^(\\*)={96}\n(?=FILE: )",
                                   lambda match: "\\" + match.group(0), content)
        if escaped:
            escaped_sections += escaped
            warnings.append(f"Séparateur FILE imbriqué échappé dans {pack_rel} ({escaped}).")
        encoded = content.encode("utf-8")
        file_content_sha256 = hashlib.sha256(encoded).hexdigest()
        if file_content_sha256 in seen_content:
            duplicate_records.append((pack_rel, seen_content[file_content_sha256]))
            continue
        seen_content[file_content_sha256] = pack_rel

        file_content_bytes = len(encoded)
        file_entries.append((pack_rel, content, authority, content_role, file_content_sha256, file_content_bytes))
        authority_counts[authority] = authority_counts.get(authority, 0) + 1
        content_role_counts[content_role] = content_role_counts.get(content_role, 0) + 1
        content_bytes += file_content_bytes
        hash_material.extend(pack_rel.encode("utf-8"))
        hash_material.extend(b"\0")
        hash_material.extend(authority.encode("utf-8"))
        hash_material.extend(b"\0")
        hash_material.extend(content_role.encode("utf-8"))
        hash_material.extend(b"\0")
        hash_material.extend(encoded)
        hash_material.extend(b"\0")

    if UNATTENDED:
        if directory_before is not None:
            if selection_mode == "curated":
                final_paths = directory_files(repo, include_patterns)
            elif selection_mode == "alltext":
                final_paths, _ = directory_all_text_files(repo)
            else:
                final_paths = directory_markdown_files(repo)
            if directory_fingerprint(final_paths) != directory_before:
                raise RuntimeError(f"Dossier source modifié pendant la lecture : {label}")
        if repo_is_git and current_commit(repo) != source_head:
            raise RuntimeError(f"HEAD a changé pendant la lecture : {label}")
        if require_clean and source_mode == "git":
            still_dirty = (
                selected_files_dirty(repo, repo_source_files)
                if selection_mode in {"curated", "alltext"}
                else markdown_dirty(repo)
            )
            if still_dirty:
                raise RuntimeError(f"Sources modifiées pendant la lecture : {label}")
        if include_wiki and wiki_is_git:
            if current_commit(wiki_path) != wiki_commit or (require_clean and markdown_dirty(wiki_path)):
                raise RuntimeError(f"Wiki modifié pendant la lecture : {label}")

    content_hash = hashlib.sha256(bytes(hash_material)).hexdigest()
    output_path = OUTPUT_DIR / pack_filename(label)
    excluded_file_count = len(excluded_records) + len(duplicate_records)
    duplicate_file_count = len(duplicate_records)

    result_base = {
        "label": label,
        "remote": remote_name,
        "output": output_path,
        "files": len(file_entries),
        "repo_files": len(repo_source_files),
        "wiki_files": len(wiki_source_files),
        "wiki_path": wiki_path,
        "hash": content_hash,
        "source_file_count": source_file_count,
        "excluded_file_count": excluded_file_count,
        "duplicate_file_count": duplicate_file_count,
        "content_bytes": content_bytes,
        "authority_counts": authority_counts,
        "content_role_counts": content_role_counts,
        "selection_mode": selection_mode,
        "source_mode": source_mode,
        "warnings": warnings,
    }

    existing_header = read_pack_header(output_path) if output_path.exists() else {}
    if (
        existing_header.get("content_sha256") == content_hash
        and existing_header.get("policy_version") == policy_version
        and existing_header.get("selection_mode", "markdown") == selection_mode
        and existing_header.get("source_mode") == source_mode
        and existing_header.get("repository") == remote_name
    ):
        return {**result_base, "changed": False}

    generated_at = datetime.now().astimezone().isoformat(timespec="seconds")
    lines = [
        "# INITKOA CONTEXT PACK",
        "",
        f"repository: {remote_name}",
        f"source_commit: {commit}",
        f"source_mode: {source_mode}",
        f"working_tree_markdown: {'dirty' if dirty else ('not-applicable' if source_mode == 'directory' else 'clean')}",  # compatibility field used by site validator
        f"working_tree_selected: {'dirty' if dirty else ('not-applicable' if source_mode == 'directory' else 'clean')}",
        f"selection_mode: {selection_mode}",
        f"wiki_source_commit: {wiki_commit}",
        f"wiki_working_tree_markdown: {'dirty' if wiki_dirty else ('clean' if include_wiki and wiki_is_git else ('excluded' if not include_wiki and wiki_path.exists() else ('not-git' if wiki_path.exists() else 'none')))}",
        f"policy_version: {policy_version}",
        f"repo_files: {len(repo_source_files)}",
        f"wiki_files: {len(wiki_source_files)}",
        f"source_files: {source_file_count}",
        f"included_files: {len(file_entries)}",
        f"excluded_files: {excluded_file_count}",
        f"duplicate_files: {duplicate_file_count}",
        f"content_bytes: {content_bytes}",
        f"authority_counts: {json.dumps(authority_counts, ensure_ascii=False, sort_keys=True, separators=(',', ':'))}",
        f"content_role_counts: {json.dumps(content_role_counts, ensure_ascii=False, sort_keys=True, separators=(',', ':'))}",
        f"generated_at: {generated_at}",
        f"files: {len(file_entries)}",
        f"content_sha256: {content_hash}",
        "",
        "=" * 96,
        "FILE INDEX",
        "=" * 96,
        "",
    ]

    if escaped_sections:
        # This applies only to exported body lines, not the source files.
        separator_index = lines.index("=" * 96)
        lines[separator_index:separator_index] = [
            "body_escape: add-one-backslash-before-nested-file-divider-v1",
        ]

    if bool(build_policy.get("publishLocalPaths", False)):
        # Insert before the first separator so header parsing remains simple.
        separator_index = lines.index("=" * 96)
        lines[separator_index:separator_index] = [
            f"source_path: {repo}",
            f"wiki_source_path: {wiki_path if wiki_path.exists() else 'none'}",
            "",
        ]

    if file_entries:
        width = len(str(len(file_entries)))
        for index, (rel, _, authority, content_role, file_sha256, file_bytes) in enumerate(file_entries, 1):
            lines.append(
                f"{index:0{width}d}. [{authority}] [{content_role}] {rel} "
                f"| bytes={file_bytes} | sha256={file_sha256}"
            )
    else:
        lines.append("(aucun fichier sélectionné)")

    if excluded_records or duplicate_records:
        lines.extend(["", "", "=" * 96, "EXCLUDED FILES", "=" * 96, ""] )
        for rel, authority, reason in excluded_records:
            if _withdrawn_name.search(rel):
                continue
            lines.append(f"- [{authority}] {rel} ({reason})")
        for rel, kept in duplicate_records:
            lines.append(f"- [duplicate] {rel} (same content as {kept})")

    lines.extend(["", ""])
    for rel, content, authority, content_role, file_sha256, file_bytes in file_entries:
        lines.extend([
            "=" * 96,
            f"FILE: {rel}",
            f"AUTHORITY: {authority}",
            f"CONTENT_ROLE: {content_role}",
            f"CONTENT_SHA256: {file_sha256}",
            f"CONTENT_BYTES: {file_bytes}",
            "=" * 96,
            "",
            content.rstrip("\n"),
            "",
            "",
        ])

    final_text = "\n".join(lines).rstrip() + "\n"
    if _withdrawn_name.search(final_text):
        raise RuntimeError(f"Référence hors périmètre de publication : {label}")
    if final_text.count("\n" + "=" * 96 + "\nFILE: ") != len(file_entries):
        raise RuntimeError(f"Encadrement FILE ambigu après sérialisation : {label}")
    pack_bytes = len(final_text.encode("utf-8"))
    warning_bytes = int(build_policy.get("warningBytes") or 0)
    max_bytes = int(build_policy.get("maxBytes") or 0)
    if max_bytes and pack_bytes > max_bytes:
        raise RuntimeError(f"Pack trop volumineux : {pack_bytes} octets > maxBytes={max_bytes}")
    if warning_bytes and pack_bytes > warning_bytes:
        warnings.append(f"Pack volumineux : {pack_bytes} octets > warningBytes={warning_bytes}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    temp_path = output_path.with_suffix(output_path.suffix + ".tmp")
    try:
        temp_path.write_text(final_text, encoding="utf-8", newline="\n")
        temp_path.replace(output_path)
    finally:
        temp_path.unlink(missing_ok=True)

    return {**result_base, "pack_bytes": pack_bytes, "warnings": warnings, "changed": True}



def pack_slug_from_filename(filename: str) -> str:
    name = re.sub(r"\.txt$", "", filename, flags=re.IGNORECASE)
    name = re.sub(r"-context-pack(?:--.*)?$", "", name, flags=re.IGNORECASE)
    return name.lower()


def read_pack_header(path: Path) -> dict[str, str]:
    header: dict[str, str] = {}
    try:
        with path.open("r", encoding="utf-8", errors="replace") as handle:
            for _ in range(40):
                line = handle.readline()
                if not line:
                    break
                stripped = line.strip()
                if not stripped or stripped.startswith("#") or stripped.startswith("="):
                    continue
                if ":" not in stripped:
                    continue
                key, value = stripped.split(":", 1)
                key = key.strip()
                if key in {
                    "repository",
                    "source_commit",
                    "source_mode",
                    "selection_mode",
                    "generated_at",
                    "files",
                    "content_sha256",
                    "policy_version",
                    "source_files",
                    "included_files",
                    "excluded_files",
                    "duplicate_files",
                    "content_bytes",
                    "authority_counts",
                    "content_role_counts",
                }:
                    header[key] = value.strip()
    except OSError:
        pass
    return header


def _header_int(header: dict[str, str], key: str) -> int | None:
    try:
        value = header.get(key)
        return int(value) if value not in {None, ""} else None
    except (TypeError, ValueError):
        return None


def write_manifest(log=None, policy: dict | None = None) -> bool:
    """Generate public/context-packs/index.json from the actual published .txt files."""
    policy = policy or load_context_pack_policy()
    policy_version = str(policy["policyVersion"])
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    packs = []

    for pack_path in sorted(OUTPUT_DIR.glob("*.txt"), key=lambda p: p.name.lower()):
        header = read_pack_header(pack_path)
        slug = pack_slug_from_filename(pack_path.name)
        full_sha256 = hashlib.sha256(pack_path.read_bytes()).hexdigest()
        category = "general" if slug in {"grammatical-framework", "senior-architect"} else "system"
        try:
            authority_counts = json.loads(header.get("authority_counts") or "{}")
            if not isinstance(authority_counts, dict):
                authority_counts = {}
        except json.JSONDecodeError:
            authority_counts = {}
        try:
            content_role_counts = json.loads(header.get("content_role_counts") or "{}")
            if not isinstance(content_role_counts, dict):
                content_role_counts = {}
        except json.JSONDecodeError:
            content_role_counts = {}

        packs.append(
            {
                "slug": slug,
                "file": pack_path.name,
                "repository": header.get("repository"),
                "sourceCommit": header.get("source_commit"),
                "generatedAt": header.get("generated_at"),
                "fileCount": _header_int(header, "files"),
                "sha256": full_sha256,
                "category": category,
                "policyVersion": header.get("policy_version"),
                "sourceFileCount": _header_int(header, "source_files"),
                "includedFileCount": _header_int(header, "included_files"),
                "excludedFileCount": _header_int(header, "excluded_files"),
                "duplicateFileCount": _header_int(header, "duplicate_files"),
                "contentBytes": _header_int(header, "content_bytes"),
                "authorityCounts": authority_counts,
                "contentRoleCounts": content_role_counts,
            }
        )

    core = {"schemaVersion": 2, "policyVersion": policy_version, "packs": packs}

    if MANIFEST_PATH.exists():
        try:
            existing = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            if {
                "schemaVersion": existing.get("schemaVersion"),
                "policyVersion": existing.get("policyVersion"),
                "packs": existing.get("packs"),
            } == core:
                if log:
                    log("Manifest : identique.")
                return False
        except (OSError, json.JSONDecodeError, TypeError):
            pass

    payload = {
        "schemaVersion": 2,
        "policyVersion": policy_version,
        "generatedAt": datetime.now().astimezone().isoformat(timespec="seconds"),
        "packs": packs,
    }
    temp_path = MANIFEST_PATH.with_suffix(".json.tmp")
    temp_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    temp_path.replace(MANIFEST_PATH)
    if log:
        log(f"Manifest : {len(packs)} pack(s) -> {MANIFEST_PATH.name}")
    return True


def write_context_pack_sitemap(log=None) -> bool:
    if not MANIFEST_PATH.exists():
        raise RuntimeError(f"Manifest absent : {MANIFEST_PATH}")
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    files = [str(pack.get("file") or "").strip() for pack in manifest.get("packs") or []]
    files = sorted(file for file in files if file.lower().endswith(".txt"))
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for file_name in files:
        # Builder filenames are URL-safe slugs; keep them stable and human-readable.
        lines.extend([
            "  <url>",
            f"    <loc>{CONTEXT_PACK_BASE_URL}/{file_name}</loc>",
            "  </url>",
        ])
    lines.append("</urlset>")
    content = "\n".join(lines) + "\n"
    if SITEMAP_PATH.exists() and SITEMAP_PATH.read_text(encoding="utf-8") == content:
        if log:
            log("Sitemap Context Packs : identique.")
        return False
    temp = SITEMAP_PATH.with_suffix(".xml.tmp")
    temp.write_text(content, encoding="utf-8", newline="\n")
    temp.replace(SITEMAP_PATH)
    if log:
        log(f"Sitemap Context Packs : {len(files)} URL(s) -> {SITEMAP_PATH.name}")
    return True


def expected_pack_filenames() -> set[str]:
    """Return the exact pack filenames managed by the current REPOS configuration."""
    return {pack_filename(label).casefold() for label, _ in included_repos()}


def cleanup_retired_packs(log=None, *, explicit_only=False) -> int:
    """Reconcile public/context-packs with the repositories managed by this builder.

    Every .txt file in OUTPUT_DIR is treated as a generated Context Pack because
    write_manifest() publishes every .txt file it finds there. A pack therefore
    must not survive merely because its source repository was removed from REPOS.
    """
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    expected = expected_pack_filenames()
    explicitly_retired = {name.casefold() for name in RETIRED_PACK_FILES}
    removed = 0

    for path in sorted(OUTPUT_DIR.glob("*.txt"), key=lambda p: p.name.casefold()):
        file_name = path.name
        normalized = file_name.casefold()
        if normalized not in explicitly_retired and (explicit_only or normalized in expected):
            continue

        try:
            path.unlink()
            removed += 1
            if log:
                reason = "retrait explicite" if normalized in explicitly_retired else "source absente de REPOS"
                log(f"Pack retiré : {file_name} ({reason})")
        except OSError as exc:
            raise RuntimeError(f"Impossible de retirer le pack obsolète {path}: {exc}") from exc

    return removed


def install_self_into_initkoa():
    # Never copy tools from a potentially dirty local checkout during daily runs.
    if UNATTENDED:
        return False
    source = Path(__file__).resolve()
    TOOL_TARGET.parent.mkdir(parents=True, exist_ok=True)
    try:
        if source == TOOL_TARGET.resolve():
            return False
    except OSError:
        pass
    source_bytes = source.read_bytes()
    if TOOL_TARGET.exists() and TOOL_TARGET.read_bytes() == source_bytes:
        return False
    TOOL_TARGET.write_bytes(source_bytes)
    return True


def install_policy_into_initkoa():
    if UNATTENDED:
        return False
    source = Path(__file__).resolve().with_name("context_pack_policy.json")
    if not source.exists():
        if POLICY_TARGET.exists():
            return False
        raise FileNotFoundError(f"Politique Context Pack absente à côté du builder : {source}")
    POLICY_TARGET.parent.mkdir(parents=True, exist_ok=True)
    try:
        if source == POLICY_TARGET.resolve():
            return False
    except OSError:
        pass
    source_bytes = source.read_bytes()
    if POLICY_TARGET.exists() and POLICY_TARGET.read_bytes() == source_bytes:
        return False
    POLICY_TARGET.write_bytes(source_bytes)
    return True


def failed_repo_labels(results) -> list[str]:
    """Return repository labels that failed during the build, in scan order."""
    return [str(result.get("label") or result.get("path") or "repo inconnu") for result in results if result.get("error")]


def log_failed_repos(log, results) -> list[str]:
    """Write a final, easy-to-spot summary of repositories that failed."""
    failed = failed_repo_labels(results)
    if failed:
        log("REPOS EN ERREUR : " + ", ".join(failed))
    return failed


def build_all(log):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    if install_self_into_initkoa():
        log(f"Builder copié dans : {TOOL_TARGET}")
    if install_policy_into_initkoa():
        log(f"Politique copiée dans : {POLICY_TARGET}")
    policy = load_context_pack_policy()
    log(f"Builder corpus : {BUILDER_VERSION} | {len(included_repos())} source(s) configurée(s)")
    log(f"Politique corpus : {policy['policyVersion']}")
    if str(policy.get("policyVersion")) != BUILDER_VERSION:
        log(f"AVERTISSEMENT : versions différentes (builder {BUILDER_VERSION} / policy {policy.get('policyVersion')}).")

    # Optional GitHub wikis are materialized once, beside each repository.
    # Existing local wiki directories are deliberately never pulled or overwritten.
    sync_all_wikis(log, policy)

    results = []
    active = included_repos()
    for index, (label, repo) in enumerate(active, 1):
        log(f"[{index}/{len(active)}] {label}")
        try:
            result = make_pack(label, repo, policy)
            results.append(result)
            marker = "MODIFIÉ" if result["changed"] else "identique"
            log(f"    {result['files']} fichier(s) [{result.get('selection_mode', 'markdown')}] -> {result['output'].name} [{marker}]")
            for warning in result.get("warnings") or []:
                log(f"    AVERTISSEMENT : {warning}")
        except Exception as exc:
            results.append({"label": label, "path": repo, "error": str(exc), "files": 0, "changed": False})
            log(f"    ERREUR : {exc}")
    # A missing/dirty source must never cause an inferred deletion. During
    # unattended runs only intentional retirements can remove published packs.
    cleanup_retired_packs(log, explicit_only=UNATTENDED or bool(failed_repo_labels(results)))
    write_manifest(log, policy)
    write_context_pack_sitemap(log)
    return results



def generated_markdown_mirror_paths() -> set[str]:
    """Return repo-relative paths currently owned by the AI mirror generator."""
    if not GENERATED_MD_STATE_PATH.exists():
        return set()
    try:
        raw = json.loads(GENERATED_MD_STATE_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return set()
    if not isinstance(raw, list):
        return set()

    paths: set[str] = set()
    public_root = INITKOA_REPO / "public"
    for item in raw:
        if not isinstance(item, str):
            continue
        rel = item.strip().replace("\\", "/").lstrip("/")
        if not rel or rel.startswith("../") or "/../" in f"/{rel}/":
            continue
        abs_path = (public_root / rel).resolve()
        try:
            abs_path.relative_to(public_root.resolve())
        except ValueError:
            continue
        paths.add(f"public/{rel}")
    return paths


def regenerate_ai_assets(log) -> list[str]:
    """Regenerate AI discovery surfaces after Context Pack reconciliation.

    The generated-path list includes both the old and new Markdown mirror sets so
    deleted mirrors are staged as deletions instead of surviving in Git.
    """
    if not AI_GENERATOR_SCRIPT.exists():
        raise RuntimeError(f"Générateur d'artefacts IA introuvable : {AI_GENERATOR_SCRIPT}")

    node = shutil.which("node")
    if not node:
        raise RuntimeError("Node.js introuvable dans PATH; impossible de régénérer llms.txt.")

    old_mirrors = generated_markdown_mirror_paths()
    log("IA : régénération de llms.txt et des surfaces de découverte...")
    result = run_command([node, AI_GENERATOR_SCRIPT], cwd=INITKOA_REPO, check=False)

    for line in (result.stdout or "").splitlines():
        if line.strip():
            log(f"    {line}")
    for line in (result.stderr or "").splitlines():
        if line.strip():
            log(f"    {line}")

    if result.returncode != 0:
        details = (result.stderr or result.stdout or "").strip()
        raise CommandError(f"Échec de la génération des artefacts IA.\n{details}")

    new_mirrors = generated_markdown_mirror_paths()
    generated_paths = set(AI_ARTIFACT_RELATIVE_PATHS) | old_mirrors | new_mirrors
    log(
        "IA : surfaces synchronisées "
        f"({len(new_mirrors)} miroir(s) Markdown; llms.txt inclus)."
    )
    return sorted(generated_paths, key=str.casefold)


def _unique_repo_paths(paths: list[str]) -> list[str]:
    """Normalize repository-relative pathspecs."""
    return sorted(
        {str(path).replace("\\", "/").strip().lstrip("/") for path in paths if str(path).strip()},
        key=str.casefold,
    )


def _tracked_repo_paths(repo: Path) -> set[str]:
    """Return every path known by the Git index, including tracked deletions."""
    result = git(repo, "ls-files", "-z")
    return {item.replace("\\", "/") for item in result.stdout.split("\0") if item}


def _ignored_untracked_repo_paths(
    repo: Path,
    paths: list[str],
    tracked: set[str],
) -> set[str]:
    """Return existing managed paths that are ignored and not already tracked.

    ``git add`` fails when an explicitly supplied path is ignored. Generated assets
    such as ``public/llms.txt`` and ``public/ai-corpus.txt`` are intentionally ignored
    because the Next.js build regenerates them. They must therefore be excluded from
    the explicit staging pathspec unless Git already tracks them.

    The check is batched through ``git check-ignore --stdin -z`` so hundreds of
    generated mirror paths do not require hundreds of Git subprocesses.
    """
    candidates: list[str] = []
    for rel in _unique_repo_paths(paths):
        prefix = rel.rstrip("/") + "/"
        tracked_by_git = rel in tracked or any(item.startswith(prefix) for item in tracked)
        if tracked_by_git:
            continue
        if (repo / Path(rel)).exists():
            candidates.append(rel)

    if not candidates:
        return set()

    payload = b"\0".join(path.encode("utf-8") for path in candidates) + b"\0"
    result = subprocess.run(
        ["git", "-C", str(repo), "check-ignore", "--stdin", "-z"],
        input=payload,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        creationflags=CREATE_NO_WINDOW,
    )
    # git check-ignore returns 0 when at least one path is ignored and 1 when none are.
    if result.returncode not in (0, 1):
        details = result.stderr.decode("utf-8", errors="replace").strip()
        raise CommandError(
            "Impossible de vérifier les fichiers ignorés par Git."
            + (f"\n{details}" if details else "")
        )

    return {
        item.decode("utf-8", errors="replace").replace("\\", "/")
        for item in result.stdout.split(b"\0")
        if item
    }


def _matchable_managed_paths(repo: Path, paths: list[str]) -> list[str]:
    """Keep only managed pathspecs that Git can safely stage.

    Rules:
    - keep tracked files, including tracked deletions;
    - keep existing untracked files only when they are not ignored;
    - drop stale generated paths that no longer exist and were never tracked;
    - drop ignored + untracked generated assets (for example ``public/llms.txt``),
      because explicitly passing one to ``git add`` makes Git fail.

    This preserves intentional ``.gitignore`` behavior while still staging every
    versioned AI artifact and every real deletion.
    """
    unique_paths = _unique_repo_paths(paths)
    tracked = _tracked_repo_paths(repo)
    ignored_untracked = _ignored_untracked_repo_paths(repo, unique_paths, tracked)

    matched: list[str] = []
    for rel in unique_paths:
        prefix = rel.rstrip("/") + "/"
        tracked_by_git = rel in tracked or any(item.startswith(prefix) for item in tracked)

        if tracked_by_git:
            matched.append(rel)
            continue

        absolute = repo / Path(rel)
        if absolute.exists() and rel not in ignored_untracked:
            matched.append(rel)

    return matched


def _write_git_pathspec_file(paths: list[str]) -> Path:
    """Write a NUL-delimited pathspec file safe for Git and Windows."""
    handle = tempfile.NamedTemporaryFile(
        mode="wb",
        prefix="initkoa-context-pack-pathspec-",
        suffix=".txt",
        delete=False,
    )
    try:
        for path in paths:
            handle.write(path.encode("utf-8") + b"\0")
        return Path(handle.name)
    finally:
        handle.close()


def git_add_paths(repo: Path, paths: list[str]):
    """Stage managed paths without a giant Windows command line.

    ``--pathspec-from-file`` avoids CreateProcess/cmd length limits. Filtering first
    also prevents stale, never-tracked mirror names from turning an otherwise valid
    sync into Git exit code 128.
    """
    matched = _matchable_managed_paths(repo, paths)
    if not matched:
        return

    pathspec_file = _write_git_pathspec_file(matched)
    try:
        git(
            repo,
            "add",
            "-A",
            f"--pathspec-from-file={pathspec_file}",
            "--pathspec-file-nul",
        )
    finally:
        try:
            pathspec_file.unlink(missing_ok=True)
        except OSError:
            pass


def staged_changes_for_paths(repo: Path, paths: list[str]) -> bool:
    """Return True when at least one managed path has a staged change."""
    matched = _matchable_managed_paths(repo, paths)
    for chunk in _chunk_git_pathspecs(matched):
        diff = git(repo, "diff", "--cached", "--quiet", "--", *chunk, check=False)
        if diff.returncode == 1:
            return True
        if diff.returncode not in (0, 1):
            details = (diff.stderr or diff.stdout or "").strip()
            raise CommandError(
                "Impossible de déterminer les changements Git."
                + (f"\n{details}" if details else "")
            )
    return False


def git_commit_only_paths(repo: Path, message: str, paths: list[str]):
    """Commit managed paths only without swallowing unrelated staged changes."""
    matched = _matchable_managed_paths(repo, paths)
    if not matched:
        return

    pathspec_file = _write_git_pathspec_file(matched)
    try:
        git(
            repo,
            "commit",
            "--only",
            "-m",
            message,
            f"--pathspec-from-file={pathspec_file}",
            "--pathspec-file-nul",
        )
    finally:
        try:
            pathspec_file.unlink(missing_ok=True)
        except OSError:
            pass


def context_pack_snapshot() -> dict[str, bytes]:
    """Exact bytes of the published corpus and both indexes."""
    paths = sorted(OUTPUT_DIR.glob("*.txt")) + [MANIFEST_PATH, SITEMAP_PATH]
    return {path.name: path.read_bytes() for path in paths if path.is_file()}


def verify_committed_pack_snapshot(repo: Path, expected: dict[str, bytes], revision="HEAD"):
    """Check validated disk bytes against the actual Git objects, not a text checkout."""
    object_format = git(repo, "rev-parse", "--show-object-format").stdout.strip()
    tree = git(repo, "ls-tree", "-r", "-z", revision, "--", "public/context-packs").stdout
    objects = {}
    for entry in tree.split("\0"):
        if not entry:
            continue
        attrs, rel = entry.split("\t", 1)
        _mode, kind, oid = attrs.split()
        if kind == "blob":
            objects[rel] = oid
    relevant = {rel for rel in objects
                if (rel.endswith(".txt") or rel in {
                    "public/context-packs/index.json", "public/context-packs/sitemap.xml"
                })}
    wanted = {"public/context-packs/" + name for name in expected}
    if relevant != wanted:
        raise RuntimeError("Fichiers Context Packs committés différents de l'ensemble validé.")
    for name, data in expected.items():
        blob = b"blob " + str(len(data)).encode("ascii") + b"\0" + data
        if hashlib.new(object_format, blob).hexdigest() != objects["public/context-packs/" + name]:
            raise RuntimeError(f"Octets Git différents pour {name}; publication annulée.")


def sync_initkoa(log, pull_first=True, *, push_remote=None, push_target=None, expected_pack_snapshot=None):
    if not is_git_repo(INITKOA_REPO):
        raise RuntimeError(f"Repo initkoa introuvable ou non Git : {INITKOA_REPO}")

    install_self_into_initkoa()
    install_policy_into_initkoa()
    policy = load_context_pack_policy()
    if pull_first:
        log("Git : pull --rebase --autostash...")
        git(INITKOA_REPO, "pull", "--rebase", "--autostash")

    # Keep published Context Packs and all AI discovery surfaces coherent even
    # when the user runs Sync only.
    cleanup_retired_packs(log, explicit_only=UNATTENDED)
    write_manifest(log, policy)
    write_context_pack_sitemap(log)
    ai_generated_paths = regenerate_ai_assets(log)
    if expected_pack_snapshot is not None and context_pack_snapshot() != expected_pack_snapshot:
        raise RuntimeError("Les packs ont changé après la validation; publication annulée.")

    relative_output = OUTPUT_DIR.relative_to(INITKOA_REPO).as_posix()
    relative_tool = TOOL_TARGET.relative_to(INITKOA_REPO).as_posix()
    relative_policy = POLICY_TARGET.relative_to(INITKOA_REPO).as_posix()
    managed_paths = [
        relative_output,
        relative_tool,
        relative_policy,
        *ai_generated_paths,
    ]

    log("Git : staging des Context Packs, du builder, de la politique et des artefacts IA...")
    git_add_paths(INITKOA_REPO, managed_paths)

    if not staged_changes_for_paths(INITKOA_REPO, managed_paths):
        log("Git : aucun changement à committer.")
    else:
        stamp = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M")
        message = f"{COMMIT_MESSAGE} ({stamp})"
        log(f"Git : commit « {message} »")
        git_commit_only_paths(INITKOA_REPO, message, managed_paths)

    if expected_pack_snapshot is not None:
        verify_committed_pack_snapshot(INITKOA_REPO, expected_pack_snapshot)
        log("Git : octets des packs et index committés conformes à la validation.")
    log("Git : push...")
    if push_remote and push_target:
        git(INITKOA_REPO, "push", push_remote, f"HEAD:refs/heads/{push_target}")
    else:
        git(INITKOA_REPO, "push")
    log("Git : sync terminé.")


def active_policy_version_for_display() -> str:
    try:
        return str(load_context_pack_policy().get("policyVersion") or "?")
    except Exception:
        return "?"


class ContextPackApp(Tk):
    def __init__(self):
        super().__init__()
        self.title(f"INITKOA Context Pack Builder v{BUILDER_VERSION} | policy {active_policy_version_for_display()}")
        self.geometry("1120x760")
        self.minsize(850, 560)
        self.work_queue = queue.Queue()
        self.is_working = False
        self.status_var = StringVar(value=f"Prêt. — Builder {BUILDER_VERSION} | Policy {active_policy_version_for_display()}")
        self._build_ui()
        self.after(100, self._process_queue)
        self.after(250, self.refresh_repo_status)

    def _refresh_window_title(self):
        self.title(f"INITKOA Context Pack Builder v{BUILDER_VERSION} | policy {active_policy_version_for_display()}")

    def _build_ui(self):
        top = ttk.Frame(self, padding=12)
        top.pack(fill=X)
        ttk.Label(top, text="INITKOA Context Pack Builder", font=("Segoe UI", 15, "bold")).pack(side=LEFT)
        ttk.Label(
            top,
            text=f"  VERSION {BUILDER_VERSION}   |   POLICY {active_policy_version_for_display()}",
            font=("Segoe UI", 11, "bold"),
        ).pack(side=LEFT, padx=(14, 0))
        ttk.Label(top, text=str(OUTPUT_DIR), font=("Segoe UI", 9)).pack(side=LEFT, padx=(18, 0))

        source_info = ttk.Frame(self, padding=(12, 0, 12, 8))
        source_info.pack(fill=X)
        ttk.Label(
            source_info,
            text=f"PYW: {Path(__file__).resolve()}   |   POLICY: {POLICY_TARGET}",
            font=("Consolas", 9),
        ).pack(side=LEFT)

        buttons = ttk.Frame(self, padding=(12, 0, 12, 8))
        buttons.pack(fill=X)
        self.build_sync_button = ttk.Button(buttons, text="Build All + Sync", command=self.build_and_sync)
        self.build_sync_button.pack(side=LEFT)
        self.build_button = ttk.Button(buttons, text="Build All", command=self.build_only)
        self.build_button.pack(side=LEFT, padx=(8, 0))
        self.sync_button = ttk.Button(buttons, text="Sync initkoa", command=self.sync_only)
        self.sync_button.pack(side=LEFT, padx=(8, 0))
        self.wiki_button = ttk.Button(buttons, text="Sync Wikis", command=self.sync_wikis_only)
        self.wiki_button.pack(side=LEFT, padx=(8, 0))
        ttk.Button(buttons, text="Ouvrir les packs", command=self.open_output).pack(side=RIGHT)
        ttk.Button(buttons, text="Actualiser", command=self.refresh_repo_status).pack(side=RIGHT, padx=(0, 8))

        table_frame = ttk.Frame(self, padding=(12, 0, 12, 8))
        table_frame.pack(fill=BOTH, expand=True)
        columns = ("repo", "path", "md", "wiki", "status")
        self.tree = ttk.Treeview(table_frame, columns=columns, show="headings", height=17)
        for col, text in [("repo", "Repo"), ("path", "Chemin local"), ("md", "Repo .md"), ("wiki", "Wiki .md"), ("status", "État")]:
            self.tree.heading(col, text=text)
        self.tree.column("repo", width=235, minwidth=180)
        self.tree.column("path", width=500, minwidth=280)
        self.tree.column("md", width=75, anchor="center", stretch=False)
        self.tree.column("wiki", width=75, anchor="center", stretch=False)
        self.tree.column("status", width=180, minwidth=120)
        scroll_y = ttk.Scrollbar(table_frame, orient="vertical", command=self.tree.yview)
        self.tree.configure(yscrollcommand=scroll_y.set)
        self.tree.pack(side=LEFT, fill=BOTH, expand=True)
        scroll_y.pack(side=RIGHT, fill=Y)

        log_frame = ttk.LabelFrame(self, text="Journal", padding=8)
        log_frame.pack(fill=BOTH, expand=True, padx=12, pady=(0, 8))
        self.log_box = ScrolledText(log_frame, height=12, wrap="word", font=("Consolas", 9))
        self.log_box.pack(fill=BOTH, expand=True)
        ttk.Label(self, textvariable=self.status_var, padding=(12, 0, 12, 10)).pack(fill=X)

    def log(self, text):
        self.work_queue.put(("log", str(text)))

    def _append_log(self, text):
        timestamp = datetime.now().strftime("%H:%M:%S")
        self.log_box.insert(END, f"[{timestamp}] {text}\n")
        self.log_box.see(END)

    def _set_working(self, value):
        self.is_working = value
        state = "disabled" if value else "normal"
        self.build_sync_button.configure(state=state)
        self.build_button.configure(state=state)
        self.sync_button.configure(state=state)
        self.wiki_button.configure(state=state)

    def _run_background(self, name, function):
        if self.is_working:
            return
        self._set_working(True)
        self.status_var.set(name)
        def worker():
            try:
                with operation_lock():
                    result = function()
                self.work_queue.put(("done", (name, result, None)))
            except Exception as exc:
                self.work_queue.put(("done", (name, None, exc)))
        threading.Thread(target=worker, daemon=True).start()

    def _process_queue(self):
        try:
            while True:
                kind, payload = self.work_queue.get_nowait()
                if kind == "log":
                    self._append_log(payload)
                elif kind == "done":
                    name, result, error = payload
                    self._set_working(False)
                    if error:
                        self.status_var.set(f"Erreur : {error}")
                        self._append_log(f"ERREUR : {error}")
                        messagebox.showerror("Erreur", str(error))
                    else:
                        self.status_var.set(f"{name} terminé.")
                        self._append_log(f"{name} terminé.")
                        if isinstance(result, list):
                            failed = failed_repo_labels(result)
                            if failed:
                                self._append_log("REPOS EN ERREUR : " + ", ".join(failed))
                    self.refresh_repo_status()
        except queue.Empty:
            pass
        self.after(100, self._process_queue)

    def refresh_repo_status(self):
        if self.is_working:
            return
        self._refresh_window_title()
        for item in self.tree.get_children():
            self.tree.delete(item)
        active = included_repos()
        try:
            policy = load_context_pack_policy()
        except Exception:
            policy = {"repositories": {}}
        for label, repo in active:
            repo_display = label
            repo_policy = _policy_repo_entry(policy, label, label)
            source_mode = source_mode_for(label, repo_policy)
            wiki_path = existing_wiki_path_for_repo(repo) or wiki_path_for_repo(repo)
            wiki_count = "-"
            if not repo.exists():
                md_count, status = "-", "ABSENT"
            elif source_mode == "directory" and not is_git_repo(repo):
                try:
                    selection_mode = str(repo_policy.get("selectionMode") or "markdown").strip().lower()
                    if selection_mode == "alltext":
                        text_files, _ = directory_all_text_files(repo)
                        md_count = str(len(text_files))
                    elif selection_mode == "curated":
                        patterns = [str(x) for x in repo_policy.get("includePatterns") or [] if str(x).strip()]
                        md_count = str(len(directory_files(repo, patterns)))
                    else:
                        md_count = str(len(directory_markdown_files(repo)))
                    status = "LOCAL"
                except Exception:
                    md_count, wiki_count, status = "?", "?", "ERREUR"
            elif not is_git_repo(repo):
                md_count, status = "-", "PAS GIT"
            else:
                try:
                    md_count = str(len(git_markdown_files(repo)))
                    repo_display = github_repo_from_remote(repo, label)
                    if wiki_path.exists():
                        wiki_count = str(len(markdown_files_in_folder(wiki_path)))
                        status = "OK + WIKI"
                    else:
                        status = "OK"
                except Exception:
                    md_count, wiki_count, status = "?", "?", "ERREUR"
            self.tree.insert("", END, values=(repo_display, str(repo), md_count, wiki_count, status))
        excluded_count = len(REPOS) - len(active)
        suffix = f"; {excluded_count} MA-Gustave exclu(s)" if excluded_count else ""
        self.status_var.set(f"Builder {BUILDER_VERSION} | Policy {active_policy_version_for_display()} — {len(active)} repos inclus{suffix}. Destination : {OUTPUT_DIR}")

    def build_only(self):
        def task():
            self.log("=" * 72)
            self.log("BUILD ALL")
            results = build_all(self.log)
            changed = sum(1 for r in results if r.get("changed"))
            errors = sum(1 for r in results if r.get("error"))
            self.log(f"Build terminé : {changed} pack(s) modifié(s), {errors} erreur(s).")
            return results
        self._run_background("Build", task)

    def build_and_sync(self):
        def task():
            self.log("=" * 72)
            self.log("BUILD ALL + SYNC")
            self.log(f"PYW exécuté : {Path(__file__).resolve()}")
            self.log(f"Policy chargée : {POLICY_TARGET}")
            self.log(f"Version interface : builder {BUILDER_VERSION} | policy {active_policy_version_for_display()}")
            if not is_git_repo(INITKOA_REPO):
                raise RuntimeError(f"Repo initkoa introuvable ou non Git : {INITKOA_REPO}")
            self.log("Git : pull --rebase --autostash...")
            git(INITKOA_REPO, "pull", "--rebase", "--autostash")
            results = build_all(self.log)
            changed = sum(1 for r in results if r.get("changed"))
            errors = sum(1 for r in results if r.get("error"))
            self.log(f"Build terminé : {changed} pack(s) modifié(s), {errors} erreur(s).")
            failed = failed_repo_labels(results)
            if errors:
                self.log("Sync annulé : au moins un repo a échoué.")
                raise RuntimeError(
                    f"{errors} repo(s) en erreur; aucun push automatique. "
                    f"REPOS EN ERREUR : {', '.join(failed)}"
                )
            sync_initkoa(self.log, pull_first=False)
            return results
        self._run_background("Build + Sync", task)

    def sync_wikis_only(self):
        def task():
            self.log("=" * 72)
            results = sync_all_wikis(self.log)
            cloned = sum(1 for r in results if r.get("status") == "cloned")
            self.log(f"Sync Wikis terminé : {cloned} nouveau(x) wiki(s) cloné(s).")
            return results
        self._run_background("Sync Wikis", task)

    def sync_only(self):
        def task():
            self.log("=" * 72)
            self.log("SYNC INITKOA")
            sync_initkoa(self.log, pull_first=True)
        self._run_background("Sync", task)

    def open_output(self):
        OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
        try:
            os.startfile(str(OUTPUT_DIR))
        except Exception as exc:
            messagebox.showerror("Erreur", str(exc))


def _report_startup_failure(exc: BaseException) -> None:
    """Persist otherwise-invisible .pyw startup failures and try to show a dialog."""
    log_path = Path(tempfile.gettempdir()) / "context_pack_builder_startup_error.log"
    details = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    try:
        log_path.write_text(details, encoding="utf-8")
    except OSError:
        pass
    try:
        root = Tk()
        root.withdraw()
        messagebox.showerror(
            "Context Pack Builder - erreur de démarrage",
            f"Le builder n'a pas pu démarrer.\n\n{exc}\n\nDiagnostic : {log_path}",
        )
        root.destroy()
    except Exception:
        pass



def _validation_detail(outcome):
    return (outcome.stderr or outcome.stdout or "").strip()


def _log_validation_success(outcome, log):
    if outcome.stdout.strip():
        log(outcome.stdout.strip())
    if outcome.stderr.strip():
        log(outcome.stderr.strip())


def validate_with_pack_recovery(checkout, node, validator, baseline, results, log):
    """Use the unchanged site validator; isolate candidates only if it fails.

    Never relax its checks or suppress a global error. Only candidate packs
    actually rejected by that same validator in isolation may be rolled back.
    The complete rebuilt corpus is then validated again before publication.
    """
    outcome = run_command([node, validator], cwd=checkout, check=False)
    if outcome.returncode == 0:
        _log_validation_success(outcome, log)
        return
    original_error = _validation_detail(outcome)
    log("Validation globale refusée; vérification isolée des nouveaux packs.")
    log(original_error)
    candidates = [
        result for result in results if result.get("changed") and not result.get("error")
        and result.get("output") is not None
    ]
    # The validator expects exactly the manifest/files/sitemap under its CWD.
    # Run it in a disposable candidate workspace with the same policy.
    actual_output = OUTPUT_DIR
    policy_bytes = POLICY_TARGET.read_bytes()
    policy = load_context_pack_policy()
    rejected = []
    with tempfile.TemporaryDirectory(prefix="koa-pack-validation-", ignore_cleanup_errors=True) as temp:
        validation_root = Path(temp)
        with isolated_site_paths(validation_root):
            POLICY_TARGET.parent.mkdir(parents=True, exist_ok=True)
            POLICY_TARGET.write_bytes(policy_bytes)
            OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
            for result in candidates:
                name = pack_filename(str(result["label"]))
                candidate = actual_output / name
                if result["output"] != candidate or not candidate.is_file():
                    raise RuntimeError(f"Pack candidat introuvable : {name}")
                data = candidate.read_bytes()
                dest = OUTPUT_DIR / name
                dest.write_bytes(data)
                try:
                    write_manifest(policy=policy)
                    write_context_pack_sitemap()
                    test = run_command([node, validator], cwd=validation_root, check=False)
                    if test.returncode:
                        rejected.append((result, name, _validation_detail(test)))
                finally:
                    dest.unlink(missing_ok=True)
    if not rejected:
        # A metadata/global/infrastructure failure cannot be assigned safely
        # to a candidate; leave the remote entirely unchanged.
        raise CommandError(f"{validator}\n{original_error}")

    for result, name, details in rejected:
        candidate = actual_output / name
        if name in baseline:
            candidate.write_bytes(baseline[name])
            action = "dernière version publiée restaurée"
        else:
            candidate.unlink(missing_ok=True)
            action = "nouveau pack non publié"
        result["error"] = "Pack refusé par la validation"
        result["changed"] = False
        log(f"VALIDATION : {result['label']} — {action}.")
        log(details)
    # Reset indexes to the base before regeneration, avoiding timestamp-only
    # commits when every proposed modification was rejected.
    for path in (MANIFEST_PATH, SITEMAP_PATH):
        if path.name in baseline:
            path.write_bytes(baseline[path.name])
        else:
            path.unlink(missing_ok=True)
    write_manifest(log, policy)
    write_context_pack_sitemap(log)
    outcome = run_command([node, validator], cwd=checkout)
    _log_validation_success(outcome, log)


def daily_build(site_repo: Path, remote: str, branch: str, log, *, plan_only=False):
    """Build against a remote ref in a detached, disposable Git worktree.

    The user's active checkout, index and local changes remain untouched.
    Only generated managed paths are committed and published, without force.
    """
    import uuid
    node = shutil.which("node")
    if not shutil.which("git") or not node:
        raise RuntimeError("Git et Node.js doivent être disponibles dans le PATH.")
    site_repo = site_repo.resolve()
    if not is_git_repo(site_repo):
        raise RuntimeError(f"Repo initkoa introuvable ou non Git : {site_repo}")
    if not remote or remote.startswith("-") or any(c.isspace() for c in remote):
        raise ValueError("Nom de remote Git invalide.")
    if not branch or branch.startswith("-"):
        raise ValueError("Nom de branche Git invalide.")
    git(site_repo, "remote", "get-url", remote)
    git(site_repo, "check-ref-format", f"refs/heads/{branch}")

    # Fetch into a unique temporary reference, not the user's local branch
    # or FETCH_HEAD. A simultaneous fetch cannot substitute another commit.
    temp_ref = f"refs/koa/context-pack-daily/{uuid.uuid4().hex}"
    refspec = f"refs/heads/{branch}:{temp_ref}"
    try:
        log(f"Git : lecture de {remote}/{branch} (checkout local intact).")
        git(site_repo, "fetch", "--no-tags", "--no-write-fetch-head", remote, refspec)
        base = git(site_repo, "rev-parse", temp_ref).stdout.strip()
        if not re.fullmatch(r"[0-9a-fA-F]{40,64}", base):
            raise RuntimeError("Impossible d'identifier le commit publié.")
        log(f"Commit de départ : {base}")
        with tempfile.TemporaryDirectory(prefix="koa-context-daily-", ignore_cleanup_errors=True) as temp:
            checkout = Path(temp) / "site"
            # The existing validator expects LF bodies. Do not allow Windows
            # core.autocrlf to transform already published packs in the isolated
            # checkout; these overrides apply to this invocation alone.
            git(site_repo, "-c", "core.autocrlf=false", "-c", "core.eol=lf",
                "worktree", "add", "--detach", checkout, base)
            try:
                with isolated_site_paths(checkout):
                    baseline = context_pack_snapshot()
                    verify_committed_pack_snapshot(checkout, baseline, revision=base)
                    log("Git : octets des packs publiés conservés (worktree LF).")
                    results = build_all(log)
                    # The unchanged production validator gets the complete
                    # generated corpus first, and again after any rollback.
                    validator = checkout / "scripts" / "validate-context-packs.mjs"
                    if not validator.is_file():
                        raise RuntimeError("Validateur Context Packs introuvable.")
                    if not any(not result.get("error") for result in results):
                        raise RuntimeError("Publication annulée : aucune source générée avec succès. "
                                           + ", ".join(failed_repo_labels(results)))
                    validate_with_pack_recovery(checkout, node, validator, baseline, results, log)
                    errors = failed_repo_labels(results)
                    successful = [result for result in results if not result.get("error")]
                    if not successful:
                        raise RuntimeError("Publication annulée : aucune source générée avec succès. "
                                           + ", ".join(errors))
                    if errors:
                        log(f"MISE À JOUR PARTIELLE : {len(successful)} source(s) OK, {len(errors)} en erreur.")
                        for label in errors:
                            previous = OUTPUT_DIR / pack_filename(label)
                            if previous.is_file():
                                log(f"    {label} : dernière version publiée conservée ({previous.name}).")
                            else:
                                log(f"    {label} : aucun pack publié disponible; nouvelle tentative la semaine prochaine.")

                    validated = context_pack_snapshot()
                    changes = git(checkout, "status", "--porcelain", "--untracked-files=all",
                                  "--", "public/context-packs").stdout.strip()
                    if not changes:
                        log("Context Packs et index identiques : aucun commit, aucun push.")
                        return False
                    if plan_only:
                        log("Mode vérification : changements validés, aucun commit ni push.")
                        return False

                    # Existing managed-path staging and AI index regeneration;
                    # explicit non-forced push from the detached worktree.
                    sync_initkoa(log, pull_first=False, push_remote=remote, push_target=branch,
                                 expected_pack_snapshot=validated)
                    return True
            finally:
                # Cleanup only the worktree created by this run.
                removed = git(site_repo, "worktree", "remove", "--force", checkout, check=False)
                if removed.returncode:
                    log(f"AVERTISSEMENT : nettoyage du worktree temporaire à vérifier : {checkout}")
    finally:
        removed_ref = git(site_repo, "update-ref", "-d", temp_ref, check=False)
        if removed_ref.returncode:
            log(f"AVERTISSEMENT : référence temporaire à vérifier : {temp_ref}")


def daily_main(argv):
    parser = argparse.ArgumentParser(description="Génération Context Packs autonome.")
    parser.add_argument("--daily", action="store_true", required=True)
    parser.add_argument("--site-repo", type=Path, default=INITKOA_REPO)
    parser.add_argument("--remote", default="origin")
    parser.add_argument("--branch", default="main")
    parser.add_argument("--log-dir", type=Path, default=(
        Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "kOA" / "ContextPackBuilder" / "logs"
    ))
    parser.add_argument("--check-only", action="store_true",
                        help="Génère et valide dans le worktree sans commit ni push.")
    options = parser.parse_args(argv)

    # Unattended execution must not request terminal or GCM input.
    os.environ["GIT_TERMINAL_PROMPT"] = "0"
    os.environ["GCM_INTERACTIVE"] = "Never"
    options.log_dir.mkdir(parents=True, exist_ok=True)
    logger = logging.getLogger("koa.context-packs.daily")
    logger.setLevel(logging.INFO)
    logger.propagate = False
    handler = TimedRotatingFileHandler(options.log_dir / "context-pack-daily.log",
                                       when="midnight", backupCount=14, encoding="utf-8")
    handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
    logger.addHandler(handler)
    try:
        logger.info("Début : %s/%s, check_only=%s", options.remote, options.branch, options.check_only)
        with operation_lock():
            published = daily_build(options.site_repo, options.remote, options.branch, logger.info,
                                    plan_only=options.check_only)
        logger.info("Terminé : %s", "publication effectuée" if published else "aucune publication")
        return 0
    except BuilderBusy as exc:
        logger.warning("Report : %s", exc)
        return 3
    except Exception:
        logger.exception("Échec de la mise à jour automatique.")
        return 1
    finally:
        logger.removeHandler(handler)
        handler.close()


def main():
    # Avoid replacing a previous GUI while it is performing an operation.
    with operation_lock():
        terminated_pids = enforce_single_instance()
    if shutil.which("git") is None:
        root = Tk()
        root.withdraw()
        messagebox.showerror("Git introuvable", "Git n'est pas disponible dans le PATH Windows.")
        root.destroy()
        return
    app = ContextPackApp()
    if terminated_pids:
        app._append_log(
            "Instance précédente terminée automatiquement : PID "
            + ", ".join(str(pid) for pid in terminated_pids)
        )
    app.mainloop()


if __name__ == "__main__":
    import sys
    if "--daily" in sys.argv[1:] or "--help" in sys.argv[1:]:
        raise SystemExit(daily_main(sys.argv[1:]))
    try:
        main()
    except BaseException as exc:
        _report_startup_failure(exc)
        raise
