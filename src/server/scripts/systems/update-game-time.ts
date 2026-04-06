// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "server/storage/components";
import { Workspace } from "@rbxts/services";
import Replecs from "@rbxts/replecs";

// Variables

let is_setup = false;

// System

function system(world: Jecs.World) {
	if (!is_setup) {
		world.set(Components.GameTime, Replecs.Networked, undefined);
		world.set(Components.GameTime, Jecs.pair(Replecs.Unreliable, Components.GameTime), undefined);
		is_setup = true;
	}

	world.set(Components.GameTime, Components.GameTime, Workspace.DistributedGameTime);
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
