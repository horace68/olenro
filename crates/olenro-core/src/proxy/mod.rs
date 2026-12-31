//! Proxy module
//!
//! Local HTTP proxy types, circuit breaker, failover queue, and provider adapters

pub mod circuit_breaker;
pub mod failover_switch;
pub mod providers;
pub mod types;

pub use types::*;
