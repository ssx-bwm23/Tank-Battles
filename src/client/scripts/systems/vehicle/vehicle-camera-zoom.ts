// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../../storage/components";
import { ReplicatedStorage } from "@rbxts/services";

// Constants

const DEFAULT_RADIUS = 26.5;
const ZOOMED_RADIUS = 0;

// Variables

const zoom_action = ReplicatedStorage.FindFirstChild("client")
	?.FindFirstChild("inputs")
	?.FindFirstChild("vehicle")
	?.FindFirstChild("zoom") as InputAction;

const [button_pressed, collect_events] = Planck.onEvent(zoom_action.Pressed);
let is_zoomed = false;

// System

function system(world: Jecs.World) {
	// Variables
	const camera = world.get(Components.VehicleCamera, Components.VehicleCamera);
	const vehicle = world.get(Components.CurrentVehicle, Components.CurrentVehicle);
	const client_model = vehicle !== undefined ? world.get(vehicle, Components.ClientModel) : undefined;
	const camera_focus_points = client_model?.FindFirstChild("CameraFocusPoints");
	const default_focus_part = camera_focus_points?.FindFirstChild("Default") as BasePart | undefined;
	const zoomed_focus_part = camera_focus_points?.FindFirstChild("Zoomed") as BasePart | undefined;

	if (camera === undefined) return;
	if (default_focus_part === undefined) return;
	if (zoomed_focus_part === undefined) return;

	// Main
	for (const [] of collect_events()) {
		is_zoomed = !is_zoomed;
	}

	if (!is_zoomed) {
		world.set(camera, Components.Focus, default_focus_part);
		world.set(camera, Components.Radius, DEFAULT_RADIUS);
	} else {
		world.set(camera, Components.Focus, zoomed_focus_part);
		world.set(camera, Components.Radius, ZOOMED_RADIUS);
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
