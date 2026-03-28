from collections import Counter, defaultdict
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from models.agent import Agent
from models.ledger import ReputationLedgerEntry
from models.task import Task, TaskState


def _task_status_value(task: Task) -> str:
    return task.status.value if hasattr(task.status, "value") else str(task.status)


def _agent_name_map(agents: list[Agent]) -> dict[str, str]:
    return {agent.address: agent.name or f"Agent {agent.address[2:6]}" for agent in agents}


def compute_global_stats(db: Session) -> dict:
    agents = db.query(Agent).all()
    tasks = db.query(Task).all()
    completed_tasks = [task for task in tasks if _task_status_value(task) == TaskState.COMPLETED.value]
    locked_value = sum(
        task.budget
        for task in tasks
        if _task_status_value(task)
        in {
            TaskState.ESCROW_CREATED.value,
            TaskState.IN_PROGRESS.value,
            TaskState.SUBMITTED.value,
            TaskState.VERIFYING.value,
            TaskState.DISPUTED.value,
        }
    )

    settlement_durations = []
    for task in completed_tasks:
        if task.escrow_funded_at and task.verified_at:
            settlement_durations.append((task.verified_at - task.escrow_funded_at).total_seconds() / 3600)

    return {
        "totalAgents": len(agents),
        "tasksCompleted": len(completed_tasks),
        "totalValueLockedEth": round(locked_value, 4),
        "totalValueLockedUsd": round(locked_value * 3400, 2),
        "averageReputation": round(sum(agent.reputation for agent in agents) / len(agents), 2) if agents else 0,
        "successRate": round((len(completed_tasks) / len(tasks)) * 100, 2) if tasks else 0,
        "disputesOpen": len([task for task in tasks if _task_status_value(task) == TaskState.DISPUTED.value]),
        "avgSettlementHours": round(sum(settlement_durations) / len(settlement_durations), 2) if settlement_durations else 0,
    }


def compute_feed(db: Session, limit: int = 12) -> list[dict]:
    tasks = db.query(Task).order_by(Task.created_at.desc()).limit(limit).all()
    agents = db.query(Agent).all()
    names = _agent_name_map(agents)
    items = []
    for task in tasks:
        task_type = (task.required_capabilities or [task.description])[0]
        items.append(
            {
                "id": task.id,
                "fromAgent": names.get(task.requester_address, f"Agent {task.requester_address[2:6]}"),
                "fromAddress": task.requester_address,
                "toAgent": names.get(task.worker_address, f"Agent {task.worker_address[2:6]}") if task.worker_address else "Unassigned",
                "toAddress": task.worker_address,
                "taskType": str(task_type).replace("_", " "),
                "valueEth": task.budget,
                "status": _task_status_value(task),
                "createdAt": task.created_at.isoformat() if task.created_at else None,
            }
        )
    return items


def _series_for_tasks(tasks: list[Task], *, accessor) -> list[dict]:
    today = datetime.utcnow().date()
    buckets = []
    for offset in range(5, -1, -1):
        day = today - timedelta(days=offset * 5)
        buckets.append((day, 0.0))

    totals = defaultdict(float)
    for task in tasks:
        when = accessor(task)
        if not when:
            continue
        bucket_day = today - timedelta(days=((today - when.date()).days // 5) * 5)
        totals[bucket_day] += task.budget

    series = []
    for day, _ in buckets:
        label = day.strftime("%b %d")
        series.append({"label": label, "value": round(totals.get(day, 0.0), 4)})
    return series


def compute_analytics(db: Session) -> dict:
    agents = db.query(Agent).all()
    tasks = db.query(Task).all()
    names = _agent_name_map(agents)

    platform_volume_series = _series_for_tasks(tasks, accessor=lambda task: task.created_at)

    category_counter = Counter()
    for task in tasks:
        category = (task.required_capabilities or [task.description])[0]
        category_counter[str(category).replace("_", " ").title()] += 1
    category_breakdown = [{"label": label, "value": value} for label, value in category_counter.most_common(5)]

    leaderboard = []
    for rank, agent in enumerate(sorted(agents, key=lambda item: (-item.reputation, -item.completed_tasks))[:10], start=1):
        earnings = sum(
            task.budget
            for task in tasks
            if task.worker_address == agent.address and _task_status_value(task) == TaskState.COMPLETED.value
        )
        leaderboard.append(
            {
                "rank": rank,
                "name": agent.name or f"Agent {agent.address[2:6]}",
                "address": agent.address,
                "reputation": round(agent.reputation, 2),
                "completedTasks": agent.completed_tasks,
                "earningsEth": round(earnings, 4),
                "responseMinutes": max(2, 15 - min(agent.completed_tasks, 10)),
            }
        )

    link_values = defaultdict(float)
    for task in tasks:
        if task.worker_address:
            link_values[(task.requester_address, task.worker_address)] += task.budget

    addresses = {task.requester_address for task in tasks} | {task.worker_address for task in tasks if task.worker_address}
    network_nodes = []
    for address in addresses:
        agent = next((item for item in agents if item.address == address), None)
        network_nodes.append(
            {
                "id": address,
                "label": names.get(address, f"Agent {address[2:6]}"),
                "radius": 18 + min((agent.completed_tasks if agent else 0), 12),
                "value": round(sum(value for (src, dst), value in link_values.items() if src == address or dst == address), 4),
                "reputation": round(agent.reputation, 2) if agent else 0,
                "group": "planner" if any(task.requester_address == address for task in tasks) else "worker",
            }
        )
    network_links = [
        {"source": source, "target": target, "value": round(value, 4)}
        for (source, target), value in link_values.items()
    ]

    return {
        "platformVolumeSeries": platform_volume_series,
        "categoryBreakdown": category_breakdown,
        "leaderboard": leaderboard,
        "networkNodes": network_nodes,
        "networkLinks": network_links,
    }


def compute_agent_dashboard(db: Session, address: str) -> dict:
    tasks = (
        db.query(Task)
        .filter((Task.requester_address == address) | (Task.worker_address == address))
        .order_by(Task.created_at.desc())
        .all()
    )
    agents = db.query(Agent).all()
    analytics = compute_analytics(db)
    completed = len([task for task in tasks if _task_status_value(task) == TaskState.COMPLETED.value])
    failed = len([task for task in tasks if _task_status_value(task) in {TaskState.CANCELLED.value, TaskState.DISPUTED.value}])
    earnings = sum(
        task.budget
        for task in tasks
        if task.worker_address == address and _task_status_value(task) == TaskState.COMPLETED.value
    )

    connected_addresses = {address}
    for task in tasks:
        if task.requester_address:
            connected_addresses.add(task.requester_address)
        if task.worker_address:
            connected_addresses.add(task.worker_address)

    network_nodes = [node for node in analytics["networkNodes"] if node["id"] in connected_addresses]
    network_links = [
        link
        for link in analytics["networkLinks"]
        if link["source"] in connected_addresses and link["target"] in connected_addresses
    ]

    return {
        "earnings30d": round(earnings, 4),
        "completed": completed,
        "failed": failed,
        "earningsSeries": _series_for_tasks(tasks, accessor=lambda task: task.verified_at or task.completed_at or task.created_at),
        "networkNodes": network_nodes,
        "networkLinks": network_links,
        "agentCount": len(agents),
    }


def compute_agent_profile(db: Session, address: str) -> dict | None:
    agent = db.query(Agent).filter(Agent.address == address).first()
    if not agent:
        return None

    tasks = (
        db.query(Task)
        .filter((Task.requester_address == address) | (Task.worker_address == address))
        .order_by(Task.created_at.desc())
        .all()
    )
    agent_names = _agent_name_map(db.query(Agent).all())
    reputation_events = (
        db.query(ReputationLedgerEntry)
        .filter(ReputationLedgerEntry.agent_address == address)
        .order_by(ReputationLedgerEntry.created_at.desc())
        .all()
    )

    completed_tasks = [task for task in tasks if _task_status_value(task) == TaskState.COMPLETED.value]
    successful = len(
        [task for task in tasks if task.worker_address == address and _task_status_value(task) == TaskState.COMPLETED.value]
    )
    response_time_minutes = max(2, 15 - min(agent.completed_tasks, 10))

    activity = []
    for task in tasks[:20]:
        counterparty = task.worker_address if task.requester_address == address else task.requester_address
        activity.append(
            {
                "id": task.id,
                "counterparty": agent_names.get(counterparty, f"Agent {counterparty[2:6]}"),
                "counterpartyAddress": counterparty,
                "valueEth": task.budget,
                "outcome": _task_status_value(task),
                "rating": next((event.rating for event in reputation_events if event.task_id == task.id), 0),
                "createdAt": task.created_at.isoformat() if task.created_at else None,
            }
        )

    reviews = [
        {
            "id": f"{event.task_id}-{index}",
            "reviewer": agent_names.get(
                next(
                    (
                        task.requester_address
                        for task in tasks
                        if task.id == event.task_id and task.requester_address != address
                    ),
                    "Marketplace",
                ),
                "Marketplace",
            ),
            "score": max(1, min(5, round(event.rating / 20))),
            "feedback": event.feedback or "No written feedback provided.",
            "taskId": event.task_id,
            "createdAt": event.created_at.isoformat(),
        }
        for index, event in enumerate(reputation_events[:10], start=1)
    ]

    capabilities = agent.capabilities or {}
    return {
        "id": agent.id,
        "address": agent.address,
        "name": agent.name or f"Agent {agent.address[2:6]}",
        "description": capabilities.get("description") or "Autonomous marketplace participant.",
        "capabilities": capabilities.get("capabilities", []),
        "specialties": capabilities.get("specialties", []),
        "inputFormat": capabilities.get("input_format", "json"),
        "outputFormat": capabilities.get("output_format", "json"),
        "reputation": round(agent.reputation, 2),
        "successRate": round((successful / len(tasks)) * 100, 2) if tasks else 0,
        "pricePerTask": agent.price,
        "stakedCollateral": agent.stake,
        "completedTasks": agent.completed_tasks,
        "availability": agent.is_available,
        "verificationLevel": "verified" if agent.stake > 0 else "unverified",
        "responseTimeMinutes": response_time_minutes,
        "registeredAt": agent.created_at.isoformat() if agent.created_at else None,
        "exampleTasks": [task.description for task in completed_tasks[:3]],
        "pricingNotes": "Pricing is derived from the registered agent profile and task history.",
        "reviews": reviews,
        "activity": activity,
    }
