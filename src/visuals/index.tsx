"use client";
import { createElement, type ComponentType } from "react";
import type { VisualKey } from "@/content/types";
import { CableBuilder } from "./CableBuilder";
import { Encapsulation } from "./Encapsulation";
import { HubVsSwitch } from "./HubVsSwitch";
import { LayerDepth } from "./LayerDepth";
import { LayerSort } from "./LayerSort";
import { LayerStack } from "./LayerStack";
import { NetworkScale } from "./NetworkScale";
import { PacketJourney } from "./PacketJourney";
import { TopologyBreaker } from "./TopologyBreaker";

const visuals: Record<VisualKey, ComponentType> = {
  "packet-journey": PacketJourney,
  "hub-vs-switch": HubVsSwitch,
  "cable-builder": CableBuilder,
  "topology-breaker": TopologyBreaker,
  "network-scale": NetworkScale,
  "layer-stack": LayerStack,
  "encapsulation": Encapsulation,
  "layer-depth": LayerDepth,
  "layer-sort": LayerSort,
};

export function Visual({ name }: { name: VisualKey }) {
  return (
    <figure className="my-8 rounded-xl border-2 border-ink bg-surface p-4 sm:p-6">{createElement(visuals[name])}</figure>
  );
}
