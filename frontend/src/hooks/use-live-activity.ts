"use client";

import { useEffect, useState } from "react";

import { subscribeToActivity } from "@/lib/websocket";
import type { ActivityFeedItem } from "@/lib/types";

export function useLiveActivity() {
  const [items, setItems] = useState<ActivityFeedItem[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToActivity(setItems);
    return unsubscribe;
  }, []);

  return items;
}
