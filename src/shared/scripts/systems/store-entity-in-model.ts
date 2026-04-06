// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/shared-components";
import world from "shared/storage/world";

// Variables

const model_query = world.query(Components.Model).without(Components.Checked).cached();

// System

// Assumes instance can only be used by one entity
function system(world: Jecs.World) {
	for (const [entity, model] of model_query) {
		if (model === undefined) continue;

		model.SetAttribute("Entity", entity);
		world.add(entity, Components.Checked);
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
