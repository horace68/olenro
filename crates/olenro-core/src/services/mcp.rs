//! MCP service
//!
//! Business logic for MCP server management

use crate::app_config::{AppType, McpServer};
use crate::database::dao::McpDao;
use crate::error::{AppError, AppResult};
use std::collections::HashMap;
use std::path::PathBuf;

/// MCP service for managing MCP servers
pub struct McpService {
    db_path: PathBuf,
}

impl McpService {
    pub fn new(db_path: PathBuf) -> Self {
        Self { db_path }
    }

    fn with_conn<F, T>(&self, f: F) -> AppResult<T>
    where
        F: FnOnce(&McpDao) -> AppResult<T>,
    {
        if let Some(parent) = self.db_path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        let conn = rusqlite::Connection::open(&self.db_path).map_err(AppError::Database)?;

        // Initialize schema if needed
        let schema = r#"
            CREATE TABLE IF NOT EXISTS mcp_servers (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                command TEXT NOT NULL,
                args TEXT NOT NULL DEFAULT '[]',
                env TEXT NOT NULL DEFAULT '{}',
                url TEXT,
                enabled INTEGER NOT NULL DEFAULT 1,
                created_at INTEGER NOT NULL,
                updated_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS mcp_app_mapping (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                app_type TEXT NOT NULL,
                server_id TEXT NOT NULL,
                UNIQUE(app_type, server_id)
            );
        "#;
        conn.execute_batch(schema).map_err(AppError::Database)?;

        let dao = McpDao::new(&conn);
        f(&dao)
    }

    /// List all MCP servers
    pub fn list_servers(&self) -> AppResult<Vec<McpServer>> {
        self.with_conn(|dao| dao.list_all())
    }

    /// Get server by ID
    pub fn get_server(&self, id: &str) -> AppResult<Option<McpServer>> {
        self.with_conn(|dao| dao.get_by_id(id))
    }

    /// Add a new MCP server
    pub fn add_server(
        &self,
        name: &str,
        command: &str,
        args: Vec<String>,
        env: HashMap<String, String>,
        url: Option<String>,
    ) -> AppResult<McpServer> {
        let now = chrono::Utc::now().timestamp();

        let server = McpServer {
            id: uuid::Uuid::new_v4().to_string(),
            name: name.to_string(),
            command: command.to_string(),
            args,
            env,
            url,
            enabled: true,
            created_at: now,
            updated_at: now,
        };

        self.with_conn(|dao| dao.insert(&server))?;
        Ok(server)
    }

    /// Remove an MCP server
    pub fn remove_server(&self, id: &str) -> AppResult<()> {
        self.with_conn(|dao| dao.delete(id))
    }

    /// Update an MCP server
    pub fn update_server(&self, server: &McpServer) -> AppResult<()> {
        self.with_conn(|dao| dao.update(server))
    }

    /// Enable/disable a server
    pub fn set_enabled(&self, id: &str, enabled: bool) -> AppResult<()> {
        if let Some(mut server) = self.get_server(id)? {
            server.enabled = enabled;
            server.updated_at = chrono::Utc::now().timestamp();
            self.with_conn(|dao| dao.update(&server))?;
        }
        Ok(())
    }

    /// Sync enabled MCP servers into the target app's native configuration file,
    /// preserving any unrelated keys/comments already present in that file.
    pub fn sync_to_app(&self, app_type: &AppType) -> AppResult<()> {
        let servers = self.list_servers()?;
        let enabled_servers: Vec<&McpServer> = servers.iter().filter(|s| s.enabled).collect();

        match app_type {
            AppType::Claude => sync_mcp_to_claude(&enabled_servers)?,
            AppType::Gemini => sync_mcp_to_gemini(&enabled_servers)?,
            AppType::Codex => sync_mcp_to_codex(&enabled_servers)?,
            AppType::OpenCode => sync_mcp_to_opencode(&enabled_servers)?,
            AppType::Hermes => sync_mcp_to_hermes(&enabled_servers)?,
            AppType::ClaudeDesktop | AppType::OpenClaw => {
                return Err(AppError::Mcp(format!(
                    "{:?} does not support MCP config",
                    app_type
                )));
            }
        }

        log::debug!(
            "Synced {} MCP servers to {:?}",
            enabled_servers.len(),
            app_type
        );
        Ok(())
    }
}

fn read_or_empty_json_object(path: &std::path::Path) -> AppResult<serde_json::Value> {
    if !path.exists() {
        return Ok(serde_json::json!({}));
    }
    let content = std::fs::read_to_string(path).map_err(AppError::Io)?;
    if content.trim().is_empty() {
        return Ok(serde_json::json!({}));
    }
    let val: serde_json::Value = serde_json::from_str(&content).map_err(AppError::Json)?;
    if val.is_object() {
        Ok(val)
    } else {
        Ok(serde_json::json!({}))
    }
}

fn build_standard_server_spec(s: &McpServer, include_type: bool) -> serde_json::Value {
    let mut obj = serde_json::Map::new();
    if let Some(url) = s.url.as_ref().filter(|u| !u.trim().is_empty()) {
        if include_type {
            obj.insert(
                "type".to_string(),
                serde_json::Value::String("http".to_string()),
            );
        }
        obj.insert("url".to_string(), serde_json::Value::String(url.clone()));
    } else {
        if include_type {
            obj.insert(
                "type".to_string(),
                serde_json::Value::String("stdio".to_string()),
            );
        }
        obj.insert(
            "command".to_string(),
            serde_json::Value::String(s.command.clone()),
        );
        if !s.args.is_empty() {
            obj.insert("args".to_string(), serde_json::json!(s.args));
        }
        if !s.env.is_empty() {
            obj.insert("env".to_string(), serde_json::json!(s.env));
        }
    }
    serde_json::Value::Object(obj)
}

/// Merge `mcpServers` map into `~/.claude.json` without clobbering existing fields.
fn sync_mcp_to_claude(enabled_servers: &[&McpServer]) -> AppResult<()> {
    let path = crate::config::get_claude_mcp_path();
    let mut root = read_or_empty_json_object(&path)?;

    let mut mcp_map = serde_json::Map::new();
    for s in enabled_servers {
        mcp_map.insert(s.name.clone(), build_standard_server_spec(s, true));
    }

    if let Some(obj) = root.as_object_mut() {
        obj.insert("mcpServers".to_string(), serde_json::Value::Object(mcp_map));
    }
    crate::config::write_json_file(&path, &root)
}

/// Merge `mcpServers` map into `~/.gemini/settings.json` (Gemini omits `type`).
fn sync_mcp_to_gemini(enabled_servers: &[&McpServer]) -> AppResult<()> {
    let dir = crate::settings::get_gemini_override_dir()
        .unwrap_or_else(|| crate::config::get_home_dir().join(".gemini"));
    let path = dir.join("settings.json");
    let mut root = read_or_empty_json_object(&path)?;

    let mut mcp_map = serde_json::Map::new();
    for s in enabled_servers {
        mcp_map.insert(s.name.clone(), build_standard_server_spec(s, false));
    }

    if let Some(obj) = root.as_object_mut() {
        obj.insert("mcpServers".to_string(), serde_json::Value::Object(mcp_map));
    }
    crate::config::write_json_file(&path, &root)
}

/// Merge `[mcp_servers.<name>]` tables into `~/.codex/config.toml` preserving comments/keys.
fn sync_mcp_to_codex(enabled_servers: &[&McpServer]) -> AppResult<()> {
    use toml_edit::{Array, DocumentMut, Item, Table, Value as TomlValue};

    let dir = crate::settings::get_codex_override_dir()
        .unwrap_or_else(|| crate::config::get_home_dir().join(".codex"));
    let path = dir.join("config.toml");

    let mut doc = if path.exists() {
        let raw = std::fs::read_to_string(&path).map_err(AppError::Io)?;
        raw.parse::<DocumentMut>()
            .unwrap_or_else(|_| DocumentMut::new())
    } else {
        DocumentMut::new()
    };

    if enabled_servers.is_empty() {
        doc.as_table_mut().remove("mcp_servers");
    } else {
        let mut servers_tbl = Table::new();
        servers_tbl.set_implicit(true);
        for s in enabled_servers {
            let mut tbl = Table::new();
            if let Some(url) = s.url.as_ref().filter(|u| !u.trim().is_empty()) {
                tbl["type"] = toml_edit::value("http");
                tbl["url"] = toml_edit::value(url.as_str());
            } else {
                tbl["type"] = toml_edit::value("stdio");
                tbl["command"] = toml_edit::value(s.command.as_str());
                if !s.args.is_empty() {
                    let mut arr = Array::new();
                    for arg in &s.args {
                        arr.push(TomlValue::from(arg.as_str()));
                    }
                    tbl["args"] = Item::Value(TomlValue::Array(arr));
                }
                if !s.env.is_empty() {
                    let mut env_tbl = Table::new();
                    let mut keys: Vec<&String> = s.env.keys().collect();
                    keys.sort();
                    for k in keys {
                        if let Some(v) = s.env.get(k) {
                            env_tbl[k.as_str()] = toml_edit::value(v.as_str());
                        }
                    }
                    tbl["env"] = Item::Table(env_tbl);
                }
            }
            servers_tbl[s.name.as_str()] = Item::Table(tbl);
        }
        doc["mcp_servers"] = Item::Table(servers_tbl);
    }

    crate::config::atomic_write(&path, doc.to_string().as_bytes())
}

/// Merge `mcp` map into `~/.config/opencode/opencode.json` using OpenCode's `local`/`remote` schema.
fn sync_mcp_to_opencode(enabled_servers: &[&McpServer]) -> AppResult<()> {
    use crate::app_config_writers::opencode_config;

    let mut root = opencode_config::read_opencode_config()?.unwrap_or_else(|| {
        serde_json::json!({
            "$schema": "https://opencode.ai/config.json"
        })
    });

    let mut mcp_map = serde_json::Map::new();
    for s in enabled_servers {
        let mut entry = serde_json::Map::new();
        if let Some(url) = s.url.as_ref().filter(|u| !u.trim().is_empty()) {
            entry.insert(
                "type".to_string(),
                serde_json::Value::String("remote".to_string()),
            );
            entry.insert("url".to_string(), serde_json::Value::String(url.clone()));
        } else {
            entry.insert(
                "type".to_string(),
                serde_json::Value::String("local".to_string()),
            );
            let mut cmd_arr = vec![serde_json::Value::String(s.command.clone())];
            cmd_arr.extend(s.args.iter().cloned().map(serde_json::Value::String));
            entry.insert("command".to_string(), serde_json::Value::Array(cmd_arr));
            if !s.env.is_empty() {
                entry.insert("environment".to_string(), serde_json::json!(s.env));
            }
        }
        entry.insert("enabled".to_string(), serde_json::Value::Bool(true));
        mcp_map.insert(s.name.clone(), serde_json::Value::Object(entry));
    }

    if let Some(obj) = root.as_object_mut() {
        obj.insert("mcp".to_string(), serde_json::Value::Object(mcp_map));
    }
    opencode_config::write_opencode_config(&root)
}

/// Merge `mcp_servers` section into `~/.hermes/config.yaml` preserving comments and extra fields.
fn sync_mcp_to_hermes(enabled_servers: &[&McpServer]) -> AppResult<()> {
    use crate::app_config_writers::hermes_config;

    let mut mcp_map = serde_json::Map::new();
    for s in enabled_servers {
        let mut spec = build_standard_server_spec(s, false);
        if let Some(obj) = spec.as_object_mut() {
            obj.insert("enabled".to_string(), serde_json::Value::Bool(true));
        }
        mcp_map.insert(s.name.clone(), spec);
    }

    hermes_config::write_mcp_servers_section(&mcp_map)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serial_test::serial;

    #[test]
    fn crud_and_enable_toggle_roundtrip() {
        let dir = tempfile::tempdir().unwrap();
        let svc = McpService::new(dir.path().join("mcp.db"));

        assert!(svc.list_servers().unwrap().is_empty());

        let mut env = HashMap::new();
        env.insert("API_TOKEN".to_string(), "secret".to_string());
        let added = svc
            .add_server(
                "filesystem",
                "npx",
                vec![
                    "-y".to_string(),
                    "@modelcontextprotocol/server-filesystem".to_string(),
                ],
                env,
                None,
            )
            .unwrap();

        assert!(added.enabled);
        let fetched = svc.get_server(&added.id).unwrap().unwrap();
        assert_eq!(fetched.name, "filesystem");
        assert_eq!(fetched.command, "npx");
        assert_eq!(fetched.args.len(), 2);
        assert_eq!(
            fetched.env.get("API_TOKEN").map(String::as_str),
            Some("secret")
        );

        svc.set_enabled(&added.id, false).unwrap();
        assert!(!svc.get_server(&added.id).unwrap().unwrap().enabled);

        svc.set_enabled(&added.id, true).unwrap();
        assert!(svc.get_server(&added.id).unwrap().unwrap().enabled);

        svc.remove_server(&added.id).unwrap();
        assert!(svc.get_server(&added.id).unwrap().is_none());
        assert!(svc.list_servers().unwrap().is_empty());
    }

    #[test]
    #[serial]
    fn sync_to_app_merges_natively_across_all_supported_apps() {
        let home = tempfile::tempdir().unwrap();
        std::env::set_var("OLENRO_TEST_HOME", home.path());

        // Pre-populate unrelated config fields in every target app to verify non-destructive merge.
        std::fs::write(
            home.path().join(".claude.json"),
            r#"{"numStartups":42,"theme":"dark"}"#,
        )
        .unwrap();
        std::fs::create_dir_all(home.path().join(".gemini")).unwrap();
        std::fs::write(
            home.path().join(".gemini").join("settings.json"),
            r#"{"selectedAuthType":"oauth-personal"}"#,
        )
        .unwrap();
        std::fs::create_dir_all(home.path().join(".codex")).unwrap();
        std::fs::write(
            home.path().join(".codex").join("config.toml"),
            "# user comment\nmodel = \"gpt-5\"\n",
        )
        .unwrap();
        std::fs::create_dir_all(home.path().join(".config").join("opencode")).unwrap();
        std::fs::write(
            home.path()
                .join(".config")
                .join("opencode")
                .join("opencode.json"),
            r#"{"$schema":"https://opencode.ai/config.json","provider":{"base_url":"https://oc.test"}}"#,
        )
        .unwrap();
        std::fs::create_dir_all(home.path().join(".hermes")).unwrap();
        std::fs::write(
            home.path().join(".hermes").join("config.yaml"),
            "# keep top comment\nmodel:\n  default: claude-sonnet\nmcp_servers:\n  fs:\n    command: old\n    timeout: 45\n",
        )
        .unwrap();

        let svc = McpService::new(home.path().join("mcp.db"));
        let mut env = HashMap::new();
        env.insert("ROOT".to_string(), "/tmp".to_string());
        let fs_srv = svc
            .add_server(
                "fs",
                "npx",
                vec!["-y".to_string(), "server-fs".to_string()],
                env,
                None,
            )
            .unwrap();
        let remote_srv = svc
            .add_server(
                "remote-docs",
                "",
                vec![],
                HashMap::new(),
                Some("https://mcp.example.com/sse".to_string()),
            )
            .unwrap();
        let disabled_srv = svc
            .add_server(
                "disabled-one",
                "node",
                vec!["x.js".to_string()],
                HashMap::new(),
                None,
            )
            .unwrap();
        svc.set_enabled(&disabled_srv.id, false).unwrap();

        // 1. Claude: ~/.claude.json preserves numStartups & theme, writes mcpServers object.
        svc.sync_to_app(&AppType::Claude).unwrap();
        let claude_v: serde_json::Value = serde_json::from_str(
            &std::fs::read_to_string(home.path().join(".claude.json")).unwrap(),
        )
        .unwrap();
        assert_eq!(claude_v["numStartups"], 42);
        assert_eq!(claude_v["theme"], "dark");
        assert!(claude_v["mcpServers"].is_object());
        assert_eq!(claude_v["mcpServers"]["fs"]["type"], "stdio");
        assert_eq!(claude_v["mcpServers"]["fs"]["command"], "npx");
        assert_eq!(claude_v["mcpServers"]["fs"]["env"]["ROOT"], "/tmp");
        assert_eq!(claude_v["mcpServers"]["remote-docs"]["type"], "http");
        assert_eq!(
            claude_v["mcpServers"]["remote-docs"]["url"],
            "https://mcp.example.com/sse"
        );
        assert!(claude_v["mcpServers"].get("disabled-one").is_none());

        // 2. Gemini: ~/.gemini/settings.json preserves selectedAuthType, omits `type`.
        svc.sync_to_app(&AppType::Gemini).unwrap();
        let gemini_v: serde_json::Value = serde_json::from_str(
            &std::fs::read_to_string(home.path().join(".gemini").join("settings.json")).unwrap(),
        )
        .unwrap();
        assert_eq!(gemini_v["selectedAuthType"], "oauth-personal");
        assert!(gemini_v["mcpServers"]["fs"].get("type").is_none());
        assert_eq!(gemini_v["mcpServers"]["fs"]["command"], "npx");
        assert_eq!(
            gemini_v["mcpServers"]["remote-docs"]["url"],
            "https://mcp.example.com/sse"
        );

        // 3. Codex: ~/.codex/config.toml preserves comment & model, writes [mcp_servers.*].
        svc.sync_to_app(&AppType::Codex).unwrap();
        let codex_raw =
            std::fs::read_to_string(home.path().join(".codex").join("config.toml")).unwrap();
        assert!(codex_raw.contains("# user comment"));
        assert!(codex_raw.contains("model = \"gpt-5\""));
        let codex_toml: toml::Value = toml::from_str(&codex_raw).unwrap();
        assert_eq!(
            codex_toml["mcp_servers"]["fs"]["command"].as_str(),
            Some("npx")
        );
        assert_eq!(
            codex_toml["mcp_servers"]["fs"]["env"]["ROOT"].as_str(),
            Some("/tmp")
        );
        assert_eq!(
            codex_toml["mcp_servers"]["remote-docs"]["url"].as_str(),
            Some("https://mcp.example.com/sse")
        );

        // 4. OpenCode: ~/.config/opencode/opencode.json preserves provider, writes local/remote under `mcp`.
        svc.sync_to_app(&AppType::OpenCode).unwrap();
        let oc_v: serde_json::Value = serde_json::from_str(
            &std::fs::read_to_string(
                home.path()
                    .join(".config")
                    .join("opencode")
                    .join("opencode.json"),
            )
            .unwrap(),
        )
        .unwrap();
        assert_eq!(oc_v["provider"]["base_url"], "https://oc.test");
        assert_eq!(oc_v["mcp"]["fs"]["type"], "local");
        assert_eq!(
            oc_v["mcp"]["fs"]["command"],
            serde_json::json!(["npx", "-y", "server-fs"])
        );
        assert_eq!(oc_v["mcp"]["fs"]["environment"]["ROOT"], "/tmp");
        assert_eq!(oc_v["mcp"]["fs"]["enabled"], true);
        assert_eq!(oc_v["mcp"]["remote-docs"]["type"], "remote");
        assert_eq!(
            oc_v["mcp"]["remote-docs"]["url"],
            "https://mcp.example.com/sse"
        );

        // 5. Hermes: ~/.hermes/config.yaml preserves comments, model section, and extra field `timeout: 45`.
        svc.sync_to_app(&AppType::Hermes).unwrap();
        let hermes_raw =
            std::fs::read_to_string(home.path().join(".hermes").join("config.yaml")).unwrap();
        assert!(hermes_raw.contains("# keep top comment"));
        let hermes_yaml: serde_yaml::Value = serde_yaml::from_str(&hermes_raw).unwrap();
        let hermes_json = serde_json::to_value(hermes_yaml).unwrap();
        assert_eq!(hermes_json["model"]["default"], "claude-sonnet");
        assert_eq!(hermes_json["mcp_servers"]["fs"]["command"], "npx");
        assert_eq!(hermes_json["mcp_servers"]["fs"]["timeout"], 45);
        assert_eq!(hermes_json["mcp_servers"]["fs"]["enabled"], true);

        // Disabling remaining servers removes [mcp_servers] table from Codex.
        svc.set_enabled(&fs_srv.id, false).unwrap();
        svc.set_enabled(&remote_srv.id, false).unwrap();
        svc.sync_to_app(&AppType::Codex).unwrap();
        let codex_after: toml::Value = toml::from_str(
            &std::fs::read_to_string(home.path().join(".codex").join("config.toml")).unwrap(),
        )
        .unwrap();
        assert!(codex_after.get("mcp_servers").is_none());

        // Unsupported apps return an error instead of writing bogus files.
        assert!(svc.sync_to_app(&AppType::ClaudeDesktop).is_err());
        assert!(svc.sync_to_app(&AppType::OpenClaw).is_err());

        std::env::remove_var("OLENRO_TEST_HOME");
    }
}
