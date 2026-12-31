//! Failover switch
//!
//! Manages automatic failover between providers

use crate::error::AppResult;
use crate::proxy::FailoverQueueItem;
use std::collections::VecDeque;

/// Failover switch for managing provider failover
pub struct FailoverSwitch {
    queue: VecDeque<FailoverQueueItem>,
}

impl FailoverSwitch {
    pub fn new() -> Self {
        Self {
            queue: VecDeque::new(),
        }
    }

    /// Add a provider to the failover queue
    pub fn add(&mut self, item: FailoverQueueItem) {
        self.queue.push_back(item);
    }

    /// Get the next provider to failover to
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> Option<String> {
        self.queue.pop_front().map(|item| item.provider_id)
    }

    /// Check if there are providers in the queue
    pub fn has_next(&self) -> bool {
        !self.queue.is_empty()
    }

    /// Check if the failover queue is empty
    pub fn is_empty(&self) -> bool {
        self.queue.is_empty()
    }

    /// Get queue length
    pub fn len(&self) -> usize {
        self.queue.len()
    }
}

impl Default for FailoverSwitch {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn fifo_queue_and_empty_checks() {
        let mut sw = FailoverSwitch::new();
        assert!(sw.is_empty());
        assert_eq!(sw.len(), 0);
        assert!(!sw.has_next());
        assert!(sw.next().is_none());

        sw.add(FailoverQueueItem {
            provider_id: "p1".to_string(),
            priority: 1,
            added_at: 100,
        });
        sw.add(FailoverQueueItem {
            provider_id: "p2".to_string(),
            priority: 2,
            added_at: 101,
        });

        assert!(!sw.is_empty());
        assert_eq!(sw.len(), 2);
        assert!(sw.has_next());
        assert_eq!(sw.next().as_deref(), Some("p1"));
        assert_eq!(sw.len(), 1);
        assert_eq!(sw.next().as_deref(), Some("p2"));
        assert!(sw.is_empty());
        assert!(sw.next().is_none());
    }
}
