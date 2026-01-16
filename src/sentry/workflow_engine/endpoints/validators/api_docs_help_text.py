DATA_SOURCES_HELP_TEXT = """
            The data sources for the monitor to use based on what you want to measure.

            **Number of Errors Metric Monitor**
            ```json
                [
                    {
                        "aggregate": "count()",
                        "dataset" : "events",
                        "environment": "prod",
                        "eventTypes": ["default", "error"],
                        "query": "is:unresolved",
                        "queryType": 0,
                        "timeWindow": 3600,
                    },
                ],
            ```

            **Users Experiencing Errors Metric Monitor**
            ```json
                [
                    {
                        "aggregate": "count_unique(tags[sentry:user])",
                        "dataset" : "events",
                        "environment": "prod",
                        "eventTypes": ["default", "error"],
                        "query": "is:unresolved",
                        "queryType": 0,
                        "timeWindow": 3600,
                    },
                ],
            ```


            **Throughput Metric Monitor**
            ```json
                [
                    {
                        "aggregate":"count(span.duration)",
                        "dataset":"events_analytics_platform",
                        "environment":"prod",
                        "eventTypes":["trace_item_span"]
                        "query":"",
                        "queryType":1,
                        "timeWindow":3600,
                        "extrapolationMode":"unknown",
                    },
                ],
            ```

            **Duration Metric Monitor**
            ```json
                [
                    {
                        "aggregate":"p95(span.duration)",
                        "dataset":"events_analytics_platform",
                        "environment":"prod",
                        "eventTypes":["trace_item_span"]
                        "query":"",
                        "queryType":1,
                        "timeWindow":3600,
                        "extrapolationMode":"unknown",
                    },
                ],
            ```

            **Failure Rate Metric Monitor**
            ```json
                [
                    {
                        "aggregate":"failure_rate()",
                        "dataset":"events_analytics_platform",
                        "environment":"prod",
                        "eventTypes":["trace_item_span"]
                        "query":"",
                        "queryType":1,
                        "timeWindow":3600,
                        "extrapolationMode":"unknown",
                    },
                ],
            ```

            **Largest Contentful Paint Metric Monitor**
            ```json
                [
                    {
                        "aggregate":"p95(measurements.lcp)",
                        "dataset":"events_analytics_platform",
                        "environment":"prod",
                        "eventTypes":["trace_item_span"]
                        "query":"",
                        "queryType":1,
                        "timeWindow":3600,
                        "extrapolationMode":"unknown",
                    },
                ],
            ```
"""

DETECTOR_CONFIG_HELP_TEXT = """
            The issue detection type configuration.


            - `detectionType`
                - `static`: Threshold based monitor
                - `percent`: Change based monitor
                - `dynamic`: Dynamic monitor
            - `comparisonDelta`: If selecting a **change** detection type, the comparison delta is the time period at which to compare against in minutes.
            For example, a value of 3600 compares the metric tracked against data 1 hour ago.
                - `300`: 5 minutes
                - `900`: 15 minutes
                - `3600`: 1 hour
                - `86400`: 1 day
                - `604800`: 1 week
                - `2592000`: 1 month

            **Threshold**
            ```json
            {
                "detectionType": "static",
            }
            ```
            **Change**
            ```json
            {
                "detectionType": "percent",
                "comparisonDelta": 3600,
            }
            ```
            **Dynamic**
            ```json
            {
                "detectionType": "dynamic",
            }
            ```
        """

CONDITION_GROUP_HELP_TEXT = """
            Issue detection configuration for when to create an issue and at what priority level.


            - `logicType`: `any`
            - `type`: Any of `gt` (greater than), `lte` (less than or equal), or `anomaly_detection` (dynamic)
            - `comparison`: Any positive integer. This is threshold that must be crossed for the monitor to create an issue, e.g. "Create a metric issue when there are more than 5 unresolved error events".
                - If creating a **dynamic** monitor, see the options below.
                    - `seasonality`: `auto`
                    - `sensitivity`: Level of responsiveness. Options are one of `low`, `medium`, or `high`
                    - `thresholdType`: If you want to be alerted to anomalies that are moving above, below, or in both directions in relation to your threshold.
                        - `0`: Above
                        - `1`: Below
                        - `2`: Above and below

            - `conditionResult`: The issue state change when the threshold is crossed.
                - `75`: High priority
                - `50`: Low priority
                - `0`: Resolved


            **Threshold and Change Monitor**
            ```json
                "logicType": "any",
                "conditions": [
                    {
                        "type": "gt",
                        "comparison": 10,
                        "conditionResult": 75
                    },
                    {
                        "type": "lte",
                        "comparison": 10,
                        "conditionResult": 0
                    }
                ],
                "actions": []
            ```

            **Threshold Monitor with Medium Priority**
            ```json
                "logicType": "any",
                "conditions": [
                    {
                        type: "gt",
                        comparison: 5,
                        conditionResult: 75
                    },
                    {
                        type: "gt",
                        comparison: 2,
                        conditionResult: 50
                    },
                    {
                        type: "lte",
                        comparison: 2,
                        conditionResult: 0
                    }
                ],
                "actions": []
            ```

            **Dynamic Monitor**
            ```json
                "logicType": "any",
                "conditions": [
                    {
                        "type": "anomaly_detection",
                        "comparison": {
                            "seasonality": "auto",
                            "sensitivity": "medium",
                            "thresholdType": 2
                        },
                        "conditionResult": 75
                    }
                ],
                "actions": []
            ```
        """

OWNER_HELP_TEXT = """
            The user or team who owns the monitor.

            **User**
            ```json
                "type": "user",
                "id": "12345",
                "name": "Jane Doe",
                "email": "jane.doe@sentry.io"
            ```

            **Team**
            ```json
                "type": "team",
                "id": "123456789",
                "name": "example-team"
            ```
        """
