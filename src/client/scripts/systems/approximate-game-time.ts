// Dependencies

import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "client/storage/components";

// System

function system(world: Jecs.World) {
	const game_time = world.get(Components.GameTime, Components.GameTime);
	const last_updated = world.get(Components.GameTime, Jecs.pair(Components.LastUpdated, Components.GameTime));
	if (game_time === undefined || last_updated === undefined) return;

	const time_since_last_update = os.clock() - last_updated;
	world.set(Components.GameTime, Components.GameTime, game_time + time_since_last_update);
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
