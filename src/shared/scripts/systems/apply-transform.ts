// Dependencies

import * as Planck from "@rbxts/planck";
import PlanckRunService from "@rbxts/planck-runservice";
import * as Jecs from "@rbxts/jecs";
import { MoveMode, OrientationMoveTool, PositionMoveTool, System } from "shared/storage/shared-types";
import Components from "../../storage/shared-components";
import world from "shared/storage/world";
import { RunService } from "@rbxts/services";

// Variables

const query = world.query(Components.Model, Components.Transform).cached();

// System

function system(world: Jecs.World) {
	for (const [entity, model, transform] of query) {
		const move_mode = world.get(entity, Components.MoveMode) || MoveMode.Transform;

		if (move_mode === MoveMode.Transform) {
			if (model.IsA("BasePart")) {
				model.CFrame = transform;
			}

			if (model.IsA("Model")) {
				model.PivotTo(transform);
			}
		}

		if (move_mode === MoveMode.Velocity) {
			const move_tool_position = world.get(entity, Components.PositionMoveTool);
			const move_tool_orientation = world.get(entity, Components.OrientationMoveTool);

			if (move_tool_position !== undefined) {
				move_tool_position.Position = transform.Position;
			}

			if (move_tool_orientation !== undefined) {
				move_tool_orientation.CFrame = transform;
			}
		}
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: RunService.IsClient() ? PlanckRunService.Phases.PreRender : undefined,
};

export = system_table;
