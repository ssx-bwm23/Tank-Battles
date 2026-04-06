// Dependencies

import * as Planck from "@rbxts/planck";
import * as PlanckRunService from "planck-runservice";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../../storage/components";
import world from "shared/storage/world";
import jecs_spring from "@rbxts/jecs-spring";
import { Players, Workspace } from "@rbxts/services";

// Variables

const camera = world.entity();
world.set(camera, Components.FOV, 70);
world.set(camera, Components.CameraType, Enum.CameraType.Scriptable);
world.set(camera, Components.Priority, 1);
world.add(camera, Components.Camera);
world.set(Components.VehicleCamera, Components.VehicleCamera, camera);

// System

function system(world: Jecs.World) {
	// Variables
	const vehicle = world.get(Components.CurrentVehicle, Components.CurrentVehicle);
	const server_model = vehicle !== undefined ? world.get(vehicle, Components.Model) : undefined;
	const client_model = vehicle !== undefined ? world.get(vehicle, Components.ClientModel) : undefined;
	const focus_part = world.get(camera, Components.Focus);
	const camera_radius = world.get(camera, Components.Radius);
	const vehicle_cursor = world.get(Components.VehicleCursor, Components.VehicleCursor);
	const cursor_world_cframe =
		vehicle_cursor !== undefined ? world.get(vehicle_cursor, Components.Transform) : undefined;

	// Enable / disable the camera
	if (vehicle === undefined) {
		world.remove(camera, Components.Enabled);
		return;
	} else {
		world.add(camera, Components.Enabled);
	}

	// Variable checks
	if (focus_part === undefined) return;
	if (cursor_world_cframe === undefined) return;
	if (camera_radius === undefined) return;

	// Check if the camera is blocked by any objects
	const raycast_params = new RaycastParams();
	if (client_model !== undefined) raycast_params.AddToFilter(client_model);
	if (server_model !== undefined) raycast_params.AddToFilter(server_model);
	const character = Players.LocalPlayer.Character;
	if (character !== undefined) raycast_params.AddToFilter(character);
	raycast_params.FilterType = Enum.RaycastFilterType.Exclude;

	const focus = focus_part.Position;
	const cursor_world_position = cursor_world_cframe.Position;
	const focus_offset = cursor_world_position.sub(focus).Unit.mul(camera_radius).mul(-1);
	const result = Workspace.Raycast(focus, focus_offset, raycast_params);
	// Move camera forward a bit so it doesn't phase into what it's colliding with
	const origin = result !== undefined ? result.Position.Lerp(focus, 0.01) : focus.add(focus_offset);
	const camera_transform = CFrame.lookAt(origin, cursor_world_position);

	// Set camera values
	world.set(camera, Jecs.pair(jecs_spring.goal, Components.Transform), camera_transform);
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: PlanckRunService.Phases.PostUpdate,
};

export = system_table;
