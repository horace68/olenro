//! OpenCode config writer
//!
//! OpenCode uses `~/.config/opencode/opencode.json` with a `provider` field
//! containing the active provider configuration and an `mcp` field for MCP servers.

use crate::error::{AppError, AppResult};
use serde_json::Value;
use std::path::PathBuf;

/// Get OpenCode config directory (`~/.config/opencode` by default, or settings override).
pub fn get_opencode_dir() -> PathBuf {
    if let Some(override_dir) = crate::settings::get_opencode_override_dir() {
        return override_dir;
    }

    crate::config::get_home_dir()
        .join(".config")
        .join("opencode")
}

/// Get OpenCode config path (`~/.config/opencode/opencode.json`).
pub fn get_opencode_config_path() -> PathBuf {
    get_opencode_dir().join("opencode.json")
}

/// Read OpenCode config (supports JSON5 syntax like comments and trailing commas).
pub fn read_opencode_config() -> AppResult<Option<serde_json::Value>> {
    let path = get_opencode_config_path();
    if !path.exists() {
        return Ok(None);
    }
    let content = std::fs::read_to_string(&path)?;
    let config: serde_json::Value = json5::from_str(&content).map_err(|e| {
        AppError::Config(format!(
            "Failed to parse OpenCode config {}: {e}",
            path.display()
        ))
    })?;
    Ok(Some(config))
}

/// Write OpenCode config
pub fn write_opencode_config(config: &Value) -> AppResult<()> {
    let path = get_opencode_config_path();
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(AppError::Io)?;
    }
    crate::config::write_json_file(&path, config)?;
    log::debug!("Wrote OpenCode opencode.json");
    Ok(())
}
