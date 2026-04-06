// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { ReplicatedStorage, Workspace } from "@rbxts/services";
import world from "shared/storage/world";

// Variables

const QUERY = world
	.query(Components.Model, Components.VehicleType)
	.with(Components.Vehicle)
	.without(Components.ClientModel)
	.cached();
const assets = ReplicatedStorage.FindFirstChild("client")?.FindFirstChild("assets") as Folder;
const vehicle_models = assets.FindFirstChild("vehicle-models") as Folder;

// Functions

function have_server_weld_points_loaded(client_weld_points: Instance, server_weld_points: Instance): boolean {
	for (const client_weld_point of client_weld_points.GetChildren()) {
		const server_weld_point = server_weld_points.FindFirstChild(client_weld_point.Name);
		if (server_weld_point === undefined) return false;
	}

	return true;
}

// System

function system(world: Jecs.World) {
	for (const [vehicle, server_model, vehicle_type] of QUERY) {
		// Variables
		const client_model_reference = vehicle_models.FindFirstChild(vehicle_type);
		const client_reference_weld_points = client_model_reference?.FindFirstChild("WeldPoints");
		const server_weld_points = server_model.FindFirstChild("WeldPoints");

		if (client_model_reference === undefined) {
			warn(`Cannot find client model for ${vehicle_type}`);
			continue;
		}
		if (client_reference_weld_points === undefined) continue;
		if (server_weld_points === undefined) continue;
		if (!have_server_weld_points_loaded(client_reference_weld_points, server_weld_points)) continue;

		// Get client model
		const client_model = client_model_reference.Clone() as Model;
		const client_weld_points = client_model.FindFirstChild("WeldPoints");
		if (client_weld_points === undefined) {
			warn(`Cannot find weld points for client model ${vehicle_type}`);
			continue;
		}

		// Weld client model to the server model
		for (const client_weld_point of client_weld_points.GetChildren()) {
			const server_weld_point = server_weld_points.FindFirstChild(client_weld_point.Name);

			if (!client_weld_point.IsA("BasePart")) continue;
			if (server_weld_point === undefined || !server_weld_point.IsA("BasePart")) {
				// The weld point hasn't loaded on the client yet
				continue;
			}

			const weld = new Instance("Weld");
			weld.Part0 = server_weld_point;
			weld.Part1 = client_weld_point;
			weld.Parent = client_weld_point;
		}

		// Make the server model invisible
		for (const part of server_model.GetDescendants()) {
			if (!part.IsA("BasePart")) continue;
			part.Transparency = 1;
		}

		world.set(vehicle, Components.ClientModel, client_model);
		client_model.Parent = Workspace;
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
