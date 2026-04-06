// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "server/storage/components";
import Replecs from "@rbxts/replecs";

// System

function system(world: Jecs.World) {
	world.set(Components.Seed, Components.Seed, math.random(0, 1_000_000_000));

	world.set(Components.Seed, Replecs.Networked, undefined);
	world.set(Components.Seed, Jecs.pair(Replecs.Reliable, Components.Seed), undefined);
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: Planck.Phase.Startup,
};

export = system_table;
