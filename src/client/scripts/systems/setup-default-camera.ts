// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";

// System

function system(world: Jecs.World) {
	const camera = world.entity();
	world.add(camera, Components.Camera);
	world.set(camera, Components.FOV, 70);
	world.set(camera, Components.Priority, 0);
	world.set(camera, Components.CameraType, Enum.CameraType.Custom);
	world.add(camera, Components.Enabled);
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: Planck.Phase.Startup,
};

export = system_table;
