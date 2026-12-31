//! Proxy commands

use crate::errors::Result;
use crate::state::CliState;
use olenro_core::provider::AppType;

pub async fn start(port: u16, address: &str, state: &CliState) -> Result<()> {
    println!("Starting proxy on {}:{}...", address, port);

    let mut proxy = state.proxy.write().await;
    proxy.set_listen_addr(address, port);
    match proxy.start().await {
        Ok(_) => println!("✓ Proxy started on http://{}:{}", address, port),
        Err(e) => println!("✗ Failed to start proxy: {}", e),
    }
    Ok(())
}

pub async fn stop(state: &CliState) -> Result<()> {
    println!("Stopping proxy...");

    match state.proxy.write().await.stop().await {
        Ok(_) => println!("✓ Proxy stopped"),
        Err(e) => println!("✗ Failed to stop proxy: {}", e),
    }
    Ok(())
}

pub async fn status(state: &CliState) -> Result<()> {
    let proxy = state.proxy.read().await;
    let status = proxy.status();
    let config = proxy.config();

    println!("Proxy status: {:?}", status);
    println!("  Address: {}", config.address);
    println!("  Port: {}", config.port);
    println!("  Enabled: {}", config.enabled);

    Ok(())
}

pub async fn takeover(app: &str, action: &str, state: &CliState) -> Result<()> {
    let Some(app_type) = AppType::from_str(app) else {
        println!("✗ Unknown app type: {}", app);
        return Ok(());
    };

    let proxy = state.proxy.read().await;
    match action.to_ascii_lowercase().as_str() {
        "status" => {
            let active = proxy.is_taken_over(app_type);
            println!(
                "Takeover status for {}: {}",
                app,
                if active { "on" } else { "off" }
            );
            return Ok(());
        }
        "on" | "enable" | "true" | "1" => match proxy.set_takeover(app_type, true) {
            Ok(_) => println!(
                "✓ Enabled proxy takeover for {} -> {}",
                app,
                proxy.proxy_url()
            ),
            Err(e) => println!("✗ Failed to enable takeover: {}", e),
        },
        "off" | "disable" | "false" | "0" => match proxy.set_takeover(app_type, false) {
            Ok(_) => println!("✓ Disabled proxy takeover for {}", app),
            Err(e) => println!("✗ Failed to disable takeover: {}", e),
        },
        _ => println!(
            "✗ Invalid takeover action '{}' (use on, off, or status)",
            action
        ),
    }
    Ok(())
}

pub async fn failover(state: &CliState) -> Result<()> {
    let _ = state;
    let svc = olenro_core::services::provider::ProviderService::new(
        olenro_core::config::get_cli_database_path(),
    );
    println!("Failover queue:");
    match svc.list_failover_queue() {
        Ok(queue) if queue.is_empty() => println!("  (empty)"),
        Ok(queue) => {
            for (i, p) in queue.iter().enumerate() {
                println!("  {}. {}", i + 1, p.name);
            }
        }
        Err(e) => println!("  error: {e}"),
    }
    Ok(())
}
