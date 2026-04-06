// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "client/storage/components";

// System

function system(world: Jecs.World) {
	world.add(Components.GameTime, Jecs.pair(Components.TrackLastUpdated, Components.GameTime));
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: Planck.Phase.Startup,
};

export = system_table;
