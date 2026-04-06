// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { Players } from "@rbxts/services";

// Variables

const player = Players.LocalPlayer;

// System

function system(world: Jecs.World) {
	const character = player.Character;
	const humanoid = character?.FindFirstChildWhichIsA("Humanoid");
	const seat_part = humanoid?.SeatPart;

	if (seat_part === undefined) {
		world.remove(Components.CurrentVehicle, Components.CurrentVehicle);
		return;
	}

	const seat_entity = seat_part.GetAttribute("Entity");
	if (!typeIs(seat_entity, "number")) {
		world.remove(Components.CurrentVehicle, Components.CurrentVehicle);
		return;
	}

	const vehicle_entity = world.target(seat_entity as Jecs.Entity, Jecs.ChildOf);
	if (vehicle_entity === undefined) {
		world.remove(Components.CurrentVehicle, Components.CurrentVehicle);
		return;
	}

	world.set(Components.CurrentVehicle, Components.CurrentVehicle, vehicle_entity);
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
