# Debug a failing GitHub Actions job with Claude Code

This repository has a test that passes on your machine and fails on the GitHub Actions runner, and the job log does not say why. When the job fails, it keeps its runner for a few minutes and lets your AI agent look at the failure where it happened: the files and the exact commands the workflow lists, and nothing else.

There is no SSH and no shell. Your agent connects with a key you made, and the job uploads a signed record of every file it read and every command it ran.

> **Pre-release.** The step is `guestpass hold`, from [guestpass](https://github.com/tenuo-ai/guestpass). No guestpass release includes it yet, so the step builds guestpass on the runner first, which takes about four minutes before the connect line appears. A release will bundle the binary.

## Try it

You need guestpass and Claude Code on your own machine.

```sh
npm install -g @tenuo/guestpass
```

1. **Make a key.** It stays on your machine; the command prints its public half.

   ```sh
   mkdir -m 700 -p ~/.guestpass
   guestpass identity --out ~/.guestpass/ci.key
   ```

2. **Name that key in the repository.** Fork this repository, then set the variable. A public key is not a secret.

   ```sh
   gh variable set GUESTPASS_KEY --body "PUBLIC_KEY_FROM_STEP_1"
   ```

3. **Start the job.** It fails at the `Test` step.

   ```sh
   gh workflow run ci.yml
   ```

4. **Connect.** The step `Keep the runner for my agent` prints one line in the job log that starts with `guestpass connect`. Run it on your machine with your key, and `--claude` to open Claude Code on it:

   ```sh
   guestpass connect guestpass2:… --identity ~/.guestpass/ci.key --claude
   ```

   Only your key can use that line, so it can sit in a public log. Keep the `Host evidence key:` value that `guestpass connect` prints on stderr to verify the record afterward.

5. **Ask.** For example: *"The test passes on my machine and fails on this runner. Find out why."* Your agent can rerun the tests on the runner, look at the git history there, and read the source, the generated file and the test output. When it has the answer it calls `guestpass_done`, and the job ends.

The answer, if you want to check your agent: the log only says an expected entry is missing from the About screen's list of changes. `scripts/changes.js` builds that list from `git log`, and `actions/checkout` fetches a single commit by default, so on the runner the history has one entry. `git log` on the runner shows it. The fix is `fetch-depth: 0` on the checkout step.

## What your agent gets

The workflow says it, in [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

```yaml
- name: Keep the runner for my agent
  if: failure()
  uses: ./
  with:
    admit: ${{ vars.GUESTPASS_KEY }}
    read: |
      package.json
      scripts/changes.js
      src/about.js
      test/about.test.js
      dist/changes.json
      test-output.log
    run: |
      ["npm","test"]
      ["git","log","--oneline","-5"]
      ["node","--version"]
    minutes: 15
```

- **Files:** the six listed, as they are on the runner after the failure.
- **Commands:** the three listed, word for word. Each runs offline, in a sandbox, without the job's secrets in its environment.
- **Time:** until your agent says it is done, or 15 minutes.
- **Who:** the key in `GUESTPASS_KEY`. Nobody approves the connection, because you named the key beforehand.

## What it fits, and what it does not

It fits a failure you can describe before it happens:

- a flaky test, rerun on the runner with debug flags;
- logs, JUnit files and dumps the job left behind;
- a build or test that fails only on the runner.

It does not fit open-ended exploring. The files and commands are written in the workflow before the job runs, commands have no network, and they do not reach the job's service containers. If you need a shell on the runner, this is not one.

| | guestpass hold | tmate, Upterm |
|---|---|---|
| What you get | Listed files and exact commands, used by your AI agent | An interactive SSH shell |
| The job's secrets | Not in a command's environment | In the shell's environment |
| Network from the runner | Commands run offline | As the job has it |
| Who can connect | The key you named | Whoever has the address, unless you limit it to keys |
| Afterwards | A signed record, uploaded with the job | Nothing |

## The record

Every job that reaches the step uploads an artifact named `guestpass-record-…`. It lists what was offered, who connected, and each file read and command run, signed by the guestpass that ran on the runner.

```sh
gh run download RUN_ID
guestpass verify-session guestpass-record-test-0/record.json \
  --root SESSION_ROOT_KEY
```

Pass the `Host evidence key` that `guestpass connect` printed on stderr (rather than taking `.root` from the downloaded file itself). That checks that nothing in the record was changed after the runner that served your session signed it. For this job it lists each allowed call, any refused out-of-scope attempt, and that the guest ended the session.

## What this does not protect against

- **What your agent reads goes to its model provider.** The listed files and command output are sent wherever your agent sends its context.
- **The listed commands run the repository's code.** For a pull request from another repository that is someone else's code, and the step refuses to run unless you set `allow-forks: true`.
- **A machine that is already compromised.** The key file on your machine is what lets you in; whoever has it can connect while a runner is kept.
- **Secrets the job wrote to disk.** A listed file is offered as it is. Do not list a file a step wrote a secret into.

## Use it in your own workflow

Add the step after the steps that can fail, and list what you would want to look at:

```yaml
- if: failure()
  uses: tenuo-ai/guestpass/actions/hold@COMMIT_OF_A_RELEASE
  with:
    admit: ${{ vars.GUESTPASS_KEY }}
    read: |
      test-results/junit.xml
    run: |
      ["npm","test"]
```

The step runs on Linux runners. The full reference is in the [guestpass guide](https://github.com/tenuo-ai/guestpass/blob/main/docs/multi-user-sharing.md#after-a-failed-ci-job).

[`action.yml`](action.yml) at the root of this repository is the same step as a thin entry point, pinned to one guestpass commit.

## License

Apache-2.0.
