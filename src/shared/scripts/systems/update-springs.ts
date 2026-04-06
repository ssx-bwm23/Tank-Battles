// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/shared-components";
import jecs_spring from "@rbxts/jecs-spring";
import scheduler from "shared/storage/scheduler";
import world from "shared/storage/world";

// System

jecs_spring.world(world);

function system(world: Jecs.World) {
	jecs_spring.system(scheduler.getDeltaTime());
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
