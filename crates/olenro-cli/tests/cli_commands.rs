//! End-to-end integration tests for the `olenro` CLI subcommand suite.
//!
//! Every test runs the compiled `olenro` binary in a child process with an
//! isolated `OLENRO_TEST_HOME` temporary directory so tests never touch real
//! user configuration or race with each other.

use assert_cmd::Command;
use predicates::prelude::*;
use std::path::Path;

fn olenro(home: &Path) -> Command {
    let mut cmd = Command::cargo_bin("olenro").expect("olenro binary");
    cmd.env("OLENRO_TEST_HOME", home);
    cmd
}

#[test]
fn version_and_doctor_commands_succeed() {
    let home = tempfile::tempdir().unwrap();

    olenro(home.path())
        .arg("version")
        .assert()
        .success()
        .stdout(predicate::str::contains("olenro "));

    olenro(home.path())
        .arg("doctor")
        .assert()
        .success()
        .stdout(predicate::str::contains("Olenro System Diagnostics"))
        .stdout(predicate::str::contains("Status: OK"));
}

#[test]
fn config_set_and_show_persist_settings() {
    let home = tempfile::tempdir().unwrap();

    olenro(home.path())
        .args(["config", "show"])
        .assert()
        .success()
        .stdout(predicate::str::contains("(default)"));

    olenro(home.path())
        .args(["config", "set", "skill_sync_method", "copy"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Set skill_sync_method = copy"));

    olenro(home.path())
        .args([
            "config",
            "set",
            "config_dir",
            "/tmp/custom-claude",
            "--app",
            "claude",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "✓ Set claude_config_dir = /tmp/custom-claude",
        ));

    olenro(home.path())
        .args(["config", "show", "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "claude_config_dir = /tmp/custom-claude",
        ));
}

#[test]
fn provider_lifecycle_and_multi_app_switch() {
    let home = tempfile::tempdir().unwrap();

    olenro(home.path())
        .args(["provider", "list"])
        .assert()
        .success()
        .stdout(predicate::str::contains("(empty)"));

    olenro(home.path())
        .args(["provider", "current", "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("(none)"));

    let add_out = olenro(home.path())
        .args([
            "provider",
            "add",
            "--name",
            "RelayOne",
            "--app",
            "claude",
            "--endpoint",
            "https://relay.example.com",
            "--api-key",
            "sk-relay-123",
        ])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let stdout = String::from_utf8(add_out).unwrap();
    // Parse ID from: "✓ Added provider: RelayOne (<uuid>)"
    let id = stdout
        .split('(')
        .nth(1)
        .and_then(|s| s.split(')').next())
        .expect("extract provider id")
        .trim()
        .to_string();

    // Update name + endpoint
    olenro(home.path())
        .args([
            "provider",
            "update",
            &id,
            "--name",
            "RelayUpdated",
            "--endpoint",
            "https://relay2.example.com",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Updated provider"));

    // Switch for Claude and OpenCode and check live files + `provider current`
    olenro(home.path())
        .args(["provider", "switch", &id, "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Switched claude to provider"));

    let claude_cfg: serde_json::Value = serde_json::from_str(
        &std::fs::read_to_string(home.path().join(".claude").join("settings.json")).unwrap(),
    )
    .unwrap();
    assert_eq!(
        claude_cfg["env"]["ANTHROPIC_BASE_URL"],
        "https://relay2.example.com"
    );

    olenro(home.path())
        .args(["provider", "current", "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("RelayUpdated"))
        .stdout(predicate::str::contains("https://relay2.example.com"));

    olenro(home.path())
        .args(["provider", "switch", &id, "--app", "opencode"])
        .assert()
        .success();
    assert!(home
        .path()
        .join(".config")
        .join("opencode")
        .join("opencode.json")
        .exists());

    // Delete provider
    olenro(home.path())
        .args(["provider", "delete", &id])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Deleted provider"));

    olenro(home.path())
        .args(["provider", "current", "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("(none)"));
}

#[test]
fn proxy_status_failover_and_takeover_roundtrip() {
    let home = tempfile::tempdir().unwrap();
    std::fs::create_dir_all(home.path().join(".claude")).unwrap();
    std::fs::write(
        home.path().join(".claude").join("settings.json"),
        r#"{"env":{"ANTHROPIC_BASE_URL":"https://api.anthropic.com"}}"#,
    )
    .unwrap();

    olenro(home.path())
        .args(["proxy", "status"])
        .assert()
        .success()
        .stdout(predicate::str::contains("Port: 15721"));

    olenro(home.path())
        .args(["proxy", "failover"])
        .assert()
        .success()
        .stdout(predicate::str::contains("(empty)"));

    olenro(home.path())
        .args(["proxy", "takeover", "claude", "on"])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "✓ Enabled proxy takeover for claude",
        ));

    olenro(home.path())
        .args(["proxy", "takeover", "claude", "status"])
        .assert()
        .success()
        .stdout(predicate::str::contains("Takeover status for claude: on"));

    let taken: serde_json::Value = serde_json::from_str(
        &std::fs::read_to_string(home.path().join(".claude").join("settings.json")).unwrap(),
    )
    .unwrap();
    assert_eq!(taken["env"]["ANTHROPIC_BASE_URL"], "http://127.0.0.1:15721");

    olenro(home.path())
        .args(["proxy", "takeover", "claude", "off"])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "✓ Disabled proxy takeover for claude",
        ));

    let restored: serde_json::Value = serde_json::from_str(
        &std::fs::read_to_string(home.path().join(".claude").join("settings.json")).unwrap(),
    )
    .unwrap();
    assert_eq!(
        restored["env"]["ANTHROPIC_BASE_URL"],
        "https://api.anthropic.com"
    );
}

#[test]
fn mcp_and_prompt_cli_commands_sync_to_disk() {
    let home = tempfile::tempdir().unwrap();

    let add_out = olenro(home.path())
        .args([
            "mcp",
            "add",
            "fs-server",
            "--command",
            "npx",
            "--args",
            "-y @modelcontextprotocol/server-filesystem",
        ])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let stdout = String::from_utf8(add_out).unwrap();
    let id = stdout
        .split('(')
        .nth(1)
        .and_then(|s| s.split(')').next())
        .unwrap()
        .trim()
        .to_string();

    olenro(home.path())
        .args(["mcp", "list"])
        .assert()
        .success()
        .stdout(predicate::str::contains("fs-server"));

    olenro(home.path())
        .args(["mcp", "sync-all"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Synced to claude"))
        .stdout(predicate::str::contains("✓ Synced to opencode"));

    let claude_mcp: serde_json::Value =
        serde_json::from_str(&std::fs::read_to_string(home.path().join(".claude.json")).unwrap())
            .unwrap();
    assert_eq!(claude_mcp["mcpServers"]["fs-server"]["command"], "npx");

    olenro(home.path())
        .args(["mcp", "delete", &id])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Deleted MCP server"));

    // Prompt set & get
    olenro(home.path())
        .args([
            "prompt",
            "set",
            "Follow clean architecture.",
            "--app",
            "opencode",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Prompt set for opencode"));

    olenro(home.path())
        .args(["prompt", "get", "--app", "opencode"])
        .assert()
        .success()
        .stdout(predicate::str::contains("Follow clean architecture."));
}

#[test]
fn skill_scan_import_toggle_sync_backup_restore_and_repos() {
    let home = tempfile::tempdir().unwrap();

    // Seed an unmanaged skill inside ~/.claude/skills/my-local-skill/SKILL.md
    let unmanaged_dir = home
        .path()
        .join(".claude")
        .join("skills")
        .join("my-local-skill");
    std::fs::create_dir_all(&unmanaged_dir).unwrap();
    std::fs::write(
        unmanaged_dir.join("SKILL.md"),
        "---\nname: My Local Skill\ndescription: Local test skill\n---\n# Instructions\n",
    )
    .unwrap();

    // Scan detects the unmanaged skill
    olenro(home.path())
        .args(["skill", "scan"])
        .assert()
        .success()
        .stdout(predicate::str::contains("my-local-skill"));

    // Import into Olenro management
    let import_out = olenro(home.path())
        .args(["skill", "import", "my-local-skill", "--apps", "claude"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let import_str = String::from_utf8(import_out).unwrap();
    let skill_id = import_str
        .split('(')
        .nth(1)
        .and_then(|s| s.split(')').next())
        .expect("extract imported skill id")
        .trim()
        .to_string();

    olenro(home.path())
        .args(["skill", "list"])
        .assert()
        .success()
        .stdout(predicate::str::contains("my-local-skill"));

    // Enable for codex and sync
    olenro(home.path())
        .args(["skill", "toggle", &skill_id, "--app", "codex"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Enabled skill"));

    olenro(home.path())
        .args(["skill", "sync", "codex"])
        .assert()
        .success();
    assert!(home
        .path()
        .join(".codex")
        .join("skills")
        .join("my-local-skill")
        .exists());

    // Disable for codex
    olenro(home.path())
        .args(["skill", "toggle", &skill_id, "--app", "codex", "--off"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Disabled skill"));

    // Uninstall creates a backup -> list backups -> restore from backup
    olenro(home.path())
        .args(["skill", "uninstall", &skill_id])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Uninstalled skill"));

    let backups_out = olenro(home.path())
        .args(["skill", "backups"])
        .assert()
        .success()
        .get_output()
        .stdout
        .clone();
    let backups_str = String::from_utf8(backups_out).unwrap();
    let backup_id = backups_str
        .lines()
        .skip(2)
        .find_map(|line| line.split_whitespace().next())
        .expect("extract backup id")
        .to_string();

    olenro(home.path())
        .args(["skill", "restore", &backup_id, "--apps", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Restored"));

    // Repo list / add / remove
    olenro(home.path())
        .args([
            "skill",
            "repo",
            "add",
            "horace68",
            "demo-skills",
            "--branch",
            "main",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "✓ Added repo horace68/demo-skills",
        ));

    olenro(home.path())
        .args(["skill", "repo", "list"])
        .assert()
        .success()
        .stdout(predicate::str::contains("demo-skills"));

    olenro(home.path())
        .args(["skill", "repo", "remove", "horace68", "demo-skills"])
        .assert()
        .success()
        .stdout(predicate::str::contains(
            "✓ Removed repo horace68/demo-skills",
        ));
}

#[test]
fn session_usage_and_git_sync_commands_work_end_to_end() {
    let home = tempfile::tempdir().unwrap();

    // 1. Seed a Claude session transcript
    let proj = home
        .path()
        .join(".claude")
        .join("projects")
        .join("-work-demo");
    std::fs::create_dir_all(&proj).unwrap();
    std::fs::write(
        proj.join("sess-42.jsonl"),
        "{\"type\":\"user\",\"sessionId\":\"sess-42\",\"cwd\":\"/tmp/demo\",\"message\":{\"role\":\"user\",\"content\":\"fix clippy lints\"}}\n",
    )
    .unwrap();

    olenro(home.path())
        .args(["session", "list", "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("sess-42"))
        .stdout(predicate::str::contains("fix clippy lints"));

    olenro(home.path())
        .args(["session", "show", "sess-42", "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("Title:    fix clippy lints"))
        .stdout(predicate::str::contains("CWD:      /tmp/demo"));

    olenro(home.path())
        .args(["session", "resume", "sess-42", "--app", "claude"])
        .assert()
        .success()
        .stdout(predicate::str::contains("claude --resume sess-42"));

    // 2. Seed usage in CLI db and verify summary / trends / costs
    let cli_db = home.path().join(".olenro-cli").join("olenro-cli.db");
    let usage_svc = olenro_core::services::usage::UsageService::new(cli_db);
    usage_svc
        .record("provider-alpha", 3, 1200, 450, 0.025)
        .unwrap();

    olenro(home.path())
        .args(["usage", "summary", "--days", "7"])
        .assert()
        .success()
        .stdout(predicate::str::contains("Requests:      3"))
        .stdout(predicate::str::contains("$0.0250"));

    olenro(home.path())
        .args(["usage", "trends"])
        .assert()
        .success()
        .stdout(predicate::str::contains("provider-alpha"));

    olenro(home.path())
        .args(["usage", "costs", "--provider", "provider-alpha"])
        .assert()
        .success()
        .stdout(predicate::str::contains("provider-alpha"));

    // 3. Git sync configure + status + push + pull against a local bare remote
    let bare_remote = tempfile::tempdir().unwrap();
    let init_bare = std::process::Command::new("git")
        .args(["init", "--bare"])
        .current_dir(bare_remote.path())
        .status()
        .unwrap();
    assert!(init_bare.success());

    olenro(home.path())
        .args(["git-sync", "status"])
        .assert()
        .success()
        .stdout(predicate::str::contains("not configured"));

    olenro(home.path())
        .args([
            "git-sync",
            "configure",
            "--repo",
            &bare_remote.path().to_string_lossy(),
            "--branch",
            "main",
        ])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ Git sync configured"));

    // Set git user identity inside ~/.olenro-cli so commit succeeds cleanly on any CI machine
    let cli_cfg_dir = home.path().join(".olenro-cli");
    std::process::Command::new("git")
        .args(["config", "user.email", "test@olenro.local"])
        .current_dir(&cli_cfg_dir)
        .status()
        .unwrap();
    std::process::Command::new("git")
        .args(["config", "user.name", "Olenro Test"])
        .current_dir(&cli_cfg_dir)
        .status()
        .unwrap();

    olenro(home.path())
        .args(["git-sync", "push"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓"));

    olenro(home.path())
        .args(["git-sync", "status"])
        .assert()
        .success()
        .stdout(predicate::str::contains("branch: main"))
        .stdout(predicate::str::contains("state:  clean"));

    olenro(home.path())
        .args(["git-sync", "pull"])
        .assert()
        .success()
        .stdout(predicate::str::contains("✓ pulled"));
}
