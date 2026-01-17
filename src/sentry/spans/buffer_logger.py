"""
BufferLogger tracks and logs slow Redis pipeline operations in the spans buffer.

It maintains a count of project/trace combinations that exceed a configurable
latency threshold and periodically logs the most frequently occurring slow operations.
"""

from __future__ import annotations

import logging
import time

from sentry import options

logger = logging.getLogger(__name__)


class BufferLogger:
    """
    Tracks slow EVALSHA operations and logs the most problematic
    project/trace combinations.

    This logger keeps a bounded map (max 100 entries) of project_and_trace keys
    to their occurrence counts and maximum latencies. When the configured latency
    threshold is exceeded, affected keys are recorded. Every 5 seconds, the top 50
    entries by count are logged at INFO level, then the tracked data is cleared.
    """

    def __init__(self):
        self._data: dict[str, tuple[int, float]] = (
            {}
        )  # Maps project_and_trace to (count, max_latency_ms)
        self._last_log_time = time.time()
        self._log_interval = 5  # seconds
        self._max_entries = 100
        self._log_top_n = 50

    def log(self, project_and_trace: str, latency_ms: float) -> None:
        """
        Record a single EVALSHA operation and periodically log the top offenders.

        :param project_and_trace: The project_id:trace_id identifier
        :param latency_ms: The EVALSHA execution latency in milliseconds
        """
        threshold = options.get("spans.buffer.evalsha-latency-threshold")

        if latency_ms <= threshold:
            return

        # Update count and max latency for this project_and_trace
        if project_and_trace in self._data:
            count, max_latency = self._data[project_and_trace]
            self._data[project_and_trace] = (count + 1, max(max_latency, latency_ms))
        else:
            self._data[project_and_trace] = (1, latency_ms)

        # Prune if exceeded max entries
        if len(self._data) > self._max_entries:
            self._prune_to_top_n(self._max_entries)

        # Check if time to log
        current_time = time.time()
        if current_time - self._last_log_time >= self._log_interval:
            self._log_top_entries()
            self._last_log_time = current_time

    def _prune_to_top_n(self, n: int) -> None:
        """
        Keep only the top N entries by count, dropping the least frequently seen.

        :param n: Number of entries to keep
        """
        if len(self._data) <= n:
            return

        # Sort by count descending and keep top N
        sorted_items = sorted(self._data.items(), key=lambda x: x[1][0], reverse=True)
        self._data = dict(sorted_items[:n])

    def _log_top_entries(self) -> None:
        """
        Log the top entries by count at INFO level, then clear the data.

        Only logs if there are entries to report.
        """
        if not self._data:
            return

        # Get top N entries sorted by count descending
        sorted_items = sorted(self._data.items(), key=lambda x: x[1][0], reverse=True)
        top_entries = sorted_items[: self._log_top_n]

        if not top_entries:
            return

        # Format for logging: project_and_trace:count:max_latency_ms
        entries_str = ", ".join(
            [f"{key}:{count}:{max_latency:.2f}" for key, (count, max_latency) in top_entries]
        )
        logger.info(
            "spans.buffer.slow_evalsha_operations",
            extra={
                "top_slow_operations": entries_str,
                "num_tracked_keys": len(self._data),
                "top_entries_count": len(top_entries),
            },
        )

        # Clear data after logging so each project/trace can be logged again in the next interval
        self._data.clear()
