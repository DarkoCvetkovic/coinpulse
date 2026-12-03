import os
from pathlib import Path
import subprocess
import tempfile
import unittest


SCRIPT = Path(__file__).with_name('maven-with-transfer-retry.sh').resolve()


class TransferRetryTest(unittest.TestCase):
    def run_maven(self, failure, failures=1):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            command = root / 'maven'
            command.write_text(
                '#!/usr/bin/env bash\n'
                'count=0\n'
                '[ ! -f "$COUNTER" ] || read -r count < "$COUNTER"\n'
                'count=$((count + 1))\n'
                'echo "$count" > "$COUNTER"\n'
                'if [ "$count" -le "$FAILURES" ]; then\n'
                '  echo "$FAILURE"\n'
                '  exit 7\n'
                'fi\n'
            )
            command.chmod(0o755)
            sleep = root / 'sleep'
            sleep.write_text('#!/usr/bin/env bash\nexit 0\n')
            sleep.chmod(0o755)
            env = dict(os.environ, PATH=f'{root}:{os.environ["PATH"]}',
                       COUNTER=str(root / 'count'), FAILURE=failure, FAILURES=str(failures))
            result = subprocess.run(['bash', str(SCRIPT), str(command)], env=env,
                                    capture_output=True, text=True)
            return result.returncode, int((root / 'count').read_text())

    def test_success_runs_once(self):
        self.assertEqual(self.run_maven('', 0), (0, 1))

    def test_throttled_transfer_recovers(self):
        self.assertEqual(self.run_maven('Could not transfer artifact plugin: status code: 429'), (0, 2))

    def test_outage_is_bounded(self):
        self.assertEqual(self.run_maven('Could not transfer artifact plugin: status code: 503', 9), (7, 3))

    def test_assertion_failure_is_not_retried(self):
        self.assertEqual(self.run_maven('There are test failures: response status code: 503'), (7, 1))

    def test_missing_artifact_is_not_retried(self):
        self.assertEqual(self.run_maven('Could not transfer artifact plugin: status code: 404'), (7, 1))


if __name__ == '__main__':
    unittest.main()
