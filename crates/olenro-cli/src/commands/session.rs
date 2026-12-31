//! Session commands

use crate::errors::Result;
use crate::output::print_table;
use olenro_core::provider::AppType;
use olenro_core::session_manager::{Session, SessionManager};

fn format_ts(ts: i64) -> String {
    chrono::DateTime::from_timestamp(ts, 0)
        .map(|dt| dt.format("%Y-%m-%d %H:%M").to_string())
        .unwrap_or_else(|| "-".to_string())
}

fn resume_command(app: AppType, id: &str) -> String {
    match app {
        AppType::Claude | AppType::ClaudeDesktop => format!("claude --resume {}", id),
        AppType::Codex => format!("codex resume {}", id),
        AppType::Gemini => format!("gemini --resume {}", id),
        AppType::OpenCode => format!("opencode --session {}", id),
        AppType::OpenClaw => format!("openclaw --resume {}", id),
        AppType::Hermes => format!("hermes --resume {}", id),
    }
}

pub async fn list(app: Option<String>, limit: usize) -> Result<()> {
    let mgr = SessionManager::new();
    let target_apps: Vec<AppType> = match app.as_deref() {
        Some(a) => match AppType::from_str(a) {
            Some(t) => vec![t],
            None => {
                println!("✗ Unknown app type: {}", a);
                return Ok(());
            }
        },
        None => vec![
            AppType::Claude,
            AppType::Codex,
            AppType::Gemini,
            AppType::OpenCode,
            AppType::OpenClaw,
            AppType::Hermes,
        ],
    };

    let mut sessions: Vec<Session> = Vec::new();
    for app_type in target_apps {
        if let Ok(mut list) = mgr.list_sessions(&app_type) {
            sessions.append(&mut list);
        }
    }
    sessions.sort_by_key(|s| std::cmp::Reverse(s.updated_at));
    sessions.truncate(limit);

    if sessions.is_empty() {
        println!("(empty)");
        return Ok(());
    }

    let rows: Vec<Vec<String>> = sessions
        .into_iter()
        .map(|s| {
            vec![
                s.id,
                s.app_type.as_str().to_string(),
                s.name,
                format_ts(s.updated_at),
                s.message_count.to_string(),
            ]
        })
        .collect();
    print_table(&["ID", "App", "Name", "Updated", "Messages"], &rows);
    Ok(())
}

pub async fn show(id: &str, app: &str) -> Result<()> {
    let Some(app_type) = AppType::from_str(app) else {
        println!("✗ Unknown app type: {}", app);
        return Ok(());
    };

    match SessionManager::new().get_session(&app_type, id) {
        Ok(Some(s)) => {
            println!("Session {} ({}):", s.id, s.app_type.as_str());
            println!("  Title:    {}", s.name);
            println!("  CWD:      {}", s.cwd.as_deref().unwrap_or("-"));
            println!("  Messages: {}", s.message_count);
            println!("  Updated:  {}", format_ts(s.updated_at));
            println!("  Path:     {}", s.path);
        }
        Ok(None) => println!("✗ Session {} not found for {}", id, app),
        Err(e) => println!("✗ Failed to load session: {}", e),
    }
    Ok(())
}

pub async fn resume(id: &str, app: &str) -> Result<()> {
    let Some(app_type) = AppType::from_str(app) else {
        println!("✗ Unknown app type: {}", app);
        return Ok(());
    };

    let cmd = resume_command(app_type, id);
    match SessionManager::new().get_session(&app_type, id) {
        Ok(Some(s)) => {
            if let Some(cwd) = s.cwd.as_deref().filter(|c| !c.is_empty()) {
                println!("Run: (cd {:?} && {})", cwd, cmd);
            } else {
                println!("Run: {}", cmd);
            }
        }
        _ => println!("Run: {}", cmd),
    }
    Ok(())
}
