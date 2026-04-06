// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import world from "shared/storage/world";

// Variables

const gui_query = world.query(Components.Model, Components.ScreenPosition).cached();

// System

function system(world: Jecs.World) {
	for (const [entity, model, screen_position] of gui_query) {
		if (!model.IsA("GuiObject")) continue;

		model.Position = screen_position;
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
