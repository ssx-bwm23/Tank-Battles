// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { Players, ServerStorage, Workspace } from "@rbxts/services";
import Panzer4H from "../classes/vehicle/panzer4h";
import Panzer4H_S from "../classes/vehicle/panzer4h_s";

// Variables

const [new_player_joined, get_new_players] = Planck.onEvent(Players.PlayerAdded);
const vehicle_models = ServerStorage.FindFirstChild("assets")?.FindFirstChild("vehicle-models") as Folder;
const panzer4H_model = vehicle_models.FindFirstChild("panzer4h") as Model;
const panzer4H_S_model = vehicle_models.FindFirstChild("panzer4h_s") as Model;

// System

function system(world: Jecs.World) {
	for (const [_, player] of get_new_players()) {
		// Multi-crew version
		const vehicle = new Panzer4H(world, player, panzer4H_model);
		const model = vehicle.model;

		model.PivotTo(new CFrame(0, 10, Players.GetPlayers().size() * 30));
		model.Parent = Workspace;

		// Single-crew version
		const vehicle2 = new Panzer4H_S(world, player, panzer4H_S_model);
		const model2 = vehicle2.model;

		model2.PivotTo(new CFrame(30, 10, Players.GetPlayers().size() * 30));
		model2.Parent = Workspace;

		// Stress test
		// for (let x = 1; x <= 10; x++) {
		// 	for (let y = 1; y <= 10; y++) {
		// 		// Multi-crew version
		// 		const vehicle = new Panzer4H(world, player, panzer4H_model);
		// 		const model = vehicle.model;

		// 		model.PivotTo(new CFrame(x * -30, 10, y * -30));
		// 		model.Parent = Workspace;
		// 	}
		// }
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	runConditions: [new_player_joined],
};

export = system_table;
