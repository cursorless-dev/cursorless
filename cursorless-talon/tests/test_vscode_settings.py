import os
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

# Make the talon source importable as the `src` package, so the module's
# relative imports (`..vendor.jstyleson`) resolve.
TALON_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(TALON_ROOT))


class _FakeContext:
    def __init__(self) -> None:
        self.matches = ""

    def action_class(self, *_args):
        return lambda cls: cls


class _FakeModule:
    def action_class(self, cls):
        return cls


_talon_stub = types.ModuleType("talon")
_talon_stub.Context = _FakeContext  # type: ignore[attr-defined]
_talon_stub.Module = _FakeModule  # type: ignore[attr-defined]
_talon_stub.actions = types.SimpleNamespace(user=None)  # type: ignore[attr-defined]
sys.modules.setdefault("talon", _talon_stub)

from src.apps import vscode_settings  # noqa: E402


class VSCodeInsidersSettingsPathTest(unittest.TestCase):
    def test_linux_finds_insiders_settings(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            config_home = Path(tmp) / ".config"
            insiders_settings = config_home / "Code - Insiders/User/settings.json"
            insiders_settings.parent.mkdir(parents=True)
            insiders_settings.write_text("{}")

            with mock.patch.dict(os.environ, {"XDG_CONFIG_HOME": str(config_home)}):
                # Talon action methods omit `self`, which pyright can't bind when called on the class
                path = vscode_settings.LinuxUserActions.vscode_settings_path()  # pyright: ignore [reportAttributeAccessIssue]

            self.assertEqual(path, insiders_settings)


if __name__ == "__main__":
    unittest.main()
