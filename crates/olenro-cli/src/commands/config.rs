//! Config commands

use crate::errors::Result;
use olenro_core::config::{get_cli_config_dir, get_cli_database_path};
use olenro_core::provider::AppType;

pub async fn handle(app: Option<String>) -> Result<()> {
    if let Some(ref a) = app {
        if AppType::from_str(a).is_none() {
            println!("✗ Unknown app type: {}", a);
            return Ok(());
        }
    }

    println!("Olenro CLI Configuration:");
    println!("  CLI config dir: {}", get_cli_config_dir().display());
    println!("  CLI database:   {}", get_cli_database_path().display());

    let prefix = app.as_ref().map(|a| format!("{a}_"));
    match olenro_core::settings::list_settings() {
        Ok(entries) => {
            let filtered: Vec<_> = entries
                .into_iter()
                .filter(|(k, _)| {
                    prefix
                        .as_ref()
                        .map(|p| {
                            k.starts_with(p)
                                || k.ends_with(&format!("_{}", app.as_deref().unwrap_or("")))
                        })
                        .unwrap_or(true)
                })
                .collect();
            if filtered.is_empty() {
                println!("  Settings:       (default)");
            } else {
                println!("  Settings:");
                for (k, v) in filtered {
                    println!("    {} = {}", k, v);
                }
            }
        }
        Err(e) => println!("  ✗ Failed to read settings: {}", e),
    }
    Ok(())
}

pub async fn set(key: &str, value: &str, app: Option<String>) -> Result<()> {
    if let Some(ref a) = app {
        if AppType::from_str(a).is_none() {
            println!("✗ Unknown app type: {}", a);
            return Ok(());
        }
    }

    let effective_key = match app {
        Some(a) if !key.starts_with(&format!("{a}_")) => format!("{a}_{key}"),
        _ => key.to_string(),
    };

    match olenro_core::settings::set_setting(&effective_key, value) {
        Ok(_) => println!("✓ Set {} = {}", effective_key, value),
        Err(e) => println!("✗ Failed to save setting: {}", e),
    }
    Ok(())
}

pub async fn dir() -> Result<()> {
    println!("{}", get_cli_config_dir().display());
    Ok(())
}
