// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { ReplicatedStorage } from "@rbxts/services";

// Variables

const vehicle_context = ReplicatedStorage.FindFirstChild("client")
	?.FindFirstChild("inputs")
	?.FindFirstChild("vehicle") as InputContext;

// System

function system(world: Jecs.World) {
	const current_vehicle = world.get(Components.CurrentVehicle, Components.CurrentVehicle);
	vehicle_context.Enabled = current_vehicle !== undefined;
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
