"""Integration tests for unattended generation, using local Git only.

Run: python tools/test_context_pack_daily.py
The fixture uses a real bare remote and real Context Pack validation. No network
credentials, remote GitHub access, user repositories or Windows tasks are touched.
"""
from contextlib import contextmanager
from importlib.machinery import SourceFileLoader
from importlib.util import module_from_spec, spec_from_loader
from pathlib import Path
import shutil
import json
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
loader = SourceFileLoader("koa_context_test_builder", str(TOOLS / "context_pack_builder.pyw"))
spec = spec_from_loader(loader.name, loader)
builder = module_from_spec(spec)
loader.exec_module(builder)


def git(repo, *args):
    return subprocess.run(["git", "-C", str(repo), *args], check=True,
                          text=True, capture_output=True).stdout.strip()


@unittest.skipUnless(shutil.which("git") and shutil.which("node"), "Git and Node.js required")
class DailyTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="koa-daily-fixture-")
        self.addCleanup(self.temp.cleanup)
        self.base = Path(self.temp.name)
        self.remote = self.base / "bare"
        self.remote.mkdir()
        git(self.remote, "init", "--bare", "--initial-branch=main")
        self.site = self.base / "site"
        self.site.mkdir()
        git(self.site, "init", "--initial-branch=main")
        self.identity(self.site)
        git(self.site, "remote", "add", "origin", str(self.remote))
        (self.site / "tools").mkdir()
        (self.site / "scripts").mkdir()
        (self.site / "public").mkdir()
        shutil.copy2(TOOLS / "context_pack_policy.json", self.site / "tools/context_pack_policy.json")
        shutil.copy2(ROOT / "scripts/validate-context-packs.mjs", self.site / "scripts/validate-context-packs.mjs")
        # Minimal discovery generator fixture: exercise the actual managed
        # staging/commit/push path with a deterministic generated artifact.
        (self.site / "scripts/generate-ai-assets.mjs").write_text(
            'import fs from "node:fs";\n'
            'const m=JSON.parse(fs.readFileSync("public/context-packs/index.json","utf8"));\n'
            'fs.writeFileSync("public/llms-full.txt",m.packs.map(p=>p.file).join("\\n")+"\\n");\n'
            'fs.writeFileSync("public/.generated-md-mirrors.json","[]");\n', encoding="utf-8")
        (self.site / "public/llms-full.txt").write_text("original\n", encoding="utf-8")
        (self.site / "README.md").write_text("published site\n", encoding="utf-8")
        git(self.site, "add", ".")
        git(self.site, "commit", "-m", "Seed site")
        git(self.site, "push", "-u", "origin", "main")
        self.original = git(self.site, "rev-parse", "HEAD")
        # Existing local edits must survive the scheduled run, both staged
        # and unstaged, even when a generated commit is pushed.
        (self.site / "README.md").write_text("local unpublished edit\n", encoding="utf-8")
        (self.site / "staged.txt").write_text("local staged file\n", encoding="utf-8")
        git(self.site, "add", "staged.txt")
        self.status = git(self.site, "status", "--porcelain")
        self.index_diff = git(self.site, "diff", "--cached")
        self.source = self.base / "source"
        self.source.mkdir()
        git(self.source, "init", "--initial-branch=main")
        self.identity(self.source)
        (self.source / "README.md").write_text("# Source\n\nValidated fixture text.\n", encoding="utf-8")
        git(self.source, "add", ".")
        git(self.source, "commit", "-m", "Initial source")
        self.logs = []
        self.repo_patch = patch.object(builder, "REPOS", [("TestSource", self.source)])
        self.repo_patch.start()
        self.addCleanup(self.repo_patch.stop)

    @staticmethod
    def identity(repo):
        git(repo, "config", "user.name", "Context Pack test")
        git(repo, "config", "user.email", "context-pack-test@example.invalid")

    def remote_head(self):
        return git(self.remote, "rev-parse", "refs/heads/main")

    def run_daily(self, **kwargs):
        return builder.daily_build(self.site, "origin", "main", self.logs.append, **kwargs)

    def assert_site_untouched(self):
        self.assertEqual(git(self.site, "rev-parse", "HEAD"), self.original)
        self.assertEqual(git(self.site, "status", "--porcelain"), self.status)
        self.assertEqual(git(self.site, "diff", "--cached"), self.index_diff)
        self.assertEqual((self.site / "README.md").read_text(), "local unpublished edit\n")
        self.assertEqual(git(self.site, "worktree", "list", "--porcelain").count("worktree "), 1)
        self.assertEqual(git(self.site, "for-each-ref", "refs/koa/context-pack-daily"), "")

    def test_check_publish_then_unchanged(self):
        self.assertFalse(self.run_daily(plan_only=True))
        self.assertEqual(self.remote_head(), self.original)
        self.assert_site_untouched()
        self.assertTrue(self.run_daily())
        published = self.remote_head()
        self.assertNotEqual(published, self.original)
        self.assertIn("Validated fixture text", git(self.remote, "show", "main:public/context-packs/testsource-context-pack.txt"))
        self.assertIn("testsource-context-pack.txt", git(self.remote, "show", "main:public/llms-full.txt"))
        self.assert_site_untouched()
        self.assertFalse(self.run_daily())
        self.assertEqual(self.remote_head(), published)
        self.assert_site_untouched()

    def test_dirty_source_no_publish(self):
        (self.source / "README.md").write_text("Unpublished edit", encoding="utf-8")
        with self.assertRaisesRegex(RuntimeError, "Publication annulée"):
            self.run_daily()
        self.assertEqual(self.remote_head(), self.original)
        self.assert_site_untouched()

    def test_partial_run_retains_dirty_and_missing_published_packs(self):
        dirty = self.base / "dirty"
        missing = self.base / "missing"
        for path in (dirty, missing):
            path.mkdir()
            git(path, "init", "--initial-branch=main")
            self.identity(path)
            (path / "README.md").write_text(f"Published {path.name} content.\n", encoding="utf-8")
            git(path, "add", ".")
            git(path, "commit", "-m", "Published")
        repos = [("TestSource", self.source), ("DirtySource", dirty), ("MissingSource", missing)]
        with patch.object(builder, "REPOS", repos):
            self.assertTrue(self.run_daily())
            old_dirty = git(self.remote, "show", "main:public/context-packs/dirtysource-context-pack.txt")
            old_missing = git(self.remote, "show", "main:public/context-packs/missingsource-context-pack.txt")
            (dirty / "README.md").write_text("Private uncommitted draft.\n", encoding="utf-8")
            shutil.rmtree(missing)
            (self.source / "README.md").write_text("New committed good content.\n", encoding="utf-8")
            git(self.source, "add", "README.md")
            git(self.source, "commit", "-m", "New valid content")
            self.assertTrue(self.run_daily())
            self.assertEqual(git(self.remote, "show", "main:public/context-packs/dirtysource-context-pack.txt"), old_dirty)
            self.assertEqual(git(self.remote, "show", "main:public/context-packs/missingsource-context-pack.txt"), old_missing)
            self.assertIn("New committed good content", git(self.remote, "show", "main:public/context-packs/testsource-context-pack.txt"))
            self.assertIn("Private uncommitted draft", (dirty / "README.md").read_text())
            manifest = json.loads(git(self.remote, "show", "main:public/context-packs/index.json"))
            self.assertEqual(len(manifest["packs"]), 3)
            self.assertTrue(any("MISE À JOUR PARTIELLE" in line for line in self.logs))
            self.assertFalse(self.run_daily())
            self.assert_site_untouched()

    def test_renamed_remote_keeps_public_url(self):
        git(self.source, "remote", "add", "origin", "https://github.com/Rejean-McCormick/UCKK.git")
        with patch.object(builder, "REPOS", [("UCKK-Moodle", self.source)]), \
             patch.object(builder, "sync_all_wikis", return_value=[]):
            self.assertTrue(self.run_daily())
            manifest = json.loads(git(self.remote, "show", "main:public/context-packs/index.json"))
            self.assertEqual([p["file"] for p in manifest["packs"]], ["uckk-moodle-context-pack.txt"])
            self.assertEqual(manifest["packs"][0]["repository"], "Rejean-McCormick/UCKK")

    def test_git_checkout_uses_clean_guard_even_for_directory_exception(self):
        with patch.object(builder, "REPOS", [("Power_Dynamics", self.source)]):
            self.assertTrue(self.run_daily())
            pack = git(self.remote, "show", "main:public/context-packs/power-dynamics-context-pack.txt")
            self.assertIn("source_mode: git", pack)
            published = self.remote_head()
            (self.source / "README.md").write_text("Private draft", encoding="utf-8")
            with self.assertRaisesRegex(RuntimeError, "Publication annulée"):
                self.run_daily()
            self.assertEqual(self.remote_head(), published)

    def test_concurrent_remote_update_rejected_without_force(self):
        real = builder.sync_initkoa
        other = self.base / "other"
        subprocess.run(["git", "clone", "--branch", "main", str(self.remote), str(other)],
                       check=True, capture_output=True)
        self.identity(other)
        concurrent = []

        def advance(log, *args, **kwargs):
            (other / "unrelated.txt").write_text("new remote change", encoding="utf-8")
            git(other, "add", ".")
            git(other, "commit", "-m", "Concurrent writer")
            git(other, "push", "origin", "main")
            concurrent.append(git(other, "rev-parse", "HEAD"))
            return real(log, *args, **kwargs)

        with patch.object(builder, "sync_initkoa", side_effect=advance):
            with self.assertRaises(builder.CommandError):
                self.run_daily()
        self.assertEqual(self.remote_head(), concurrent[0])
        self.assertEqual(git(self.remote, "show", "main:unrelated.txt"), "new remote change")
        self.assert_site_untouched()

    def test_operation_lock_blocks_other_process(self):
        lock = self.base / "test-operation.lock"
        script = """
from importlib.machinery import SourceFileLoader
from importlib.util import module_from_spec, spec_from_loader
from pathlib import Path
import sys
loader=SourceFileLoader("lock_test",sys.argv[1])
mod=module_from_spec(spec_from_loader(loader.name,loader)); loader.exec_module(mod)
mod.OPERATION_LOCK_PATH=Path(sys.argv[2])
try:
    with mod.operation_lock():
        print("acquired")
except mod.BuilderBusy:
    print("busy")
"""
        command = [sys.executable, "-c", script, str(TOOLS / "context_pack_builder.pyw"), str(lock)]
        with patch.object(builder, "OPERATION_LOCK_PATH", lock):
            with builder.operation_lock():
                result = subprocess.run(command, check=True, text=True, capture_output=True)
                self.assertEqual(result.stdout.strip(), "busy")
            result = subprocess.run(command, check=True, text=True, capture_output=True)
            self.assertEqual(result.stdout.strip(), "acquired")

    def test_approved_directory_mode_and_concurrent_edit(self):
        directory = self.base / "power-directory"
        directory.mkdir()
        manuscript = directory / "README.md"
        manuscript.write_text("# Power Dynamics\n\nApproved directory content.\n", encoding="utf-8")
        with patch.object(builder, "REPOS", [("Power_Dynamics", directory)]):
            self.assertTrue(self.run_daily())
            published = self.remote_head()
            pack = git(self.remote, "show", "main:public/context-packs/power-dynamics-context-pack.txt")
            self.assertIn("source_mode: directory", pack)
            self.assertIn("source_commit: local-directory", pack)

            original_read = builder.read_source_text

            def edit_during_read(path):
                text = original_read(path)
                manuscript.write_text("Changed during snapshot; must not publish.\n", encoding="utf-8")
                return text

            with patch.object(builder, "read_source_text", side_effect=edit_during_read):
                with self.assertRaisesRegex(RuntimeError, "Publication annulée"):
                    self.run_daily()
            self.assertEqual(self.remote_head(), published)
            self.assert_site_untouched()

    def test_validator_failure_no_publish(self):
        real = builder.build_all

        def corrupt(log):
            results = real(log)
            builder.MANIFEST_PATH.write_text("invalid JSON", encoding="utf-8")
            return results

        with patch.object(builder, "build_all", side_effect=corrupt):
            with self.assertRaises(builder.CommandError):
                self.run_daily()
        self.assertEqual(self.remote_head(), self.original)
        self.assert_site_untouched()


if __name__ == "__main__":
    unittest.main(verbosity=2)
