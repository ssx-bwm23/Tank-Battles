// Dependencies

import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../../storage/components";
import { GamepadService, Players, ReplicatedStorage, UserInputService, Workspace } from "@rbxts/services";
import world from "shared/storage/world";

// Constants

const PI = math.pi;
const MAX_LATITUDE = 0.4 * PI;
const MIN_LATITUDE = -0.4 * PI;
const CURSOR_SENSITIVITY = 0.001;
const CURSOR_SCREEN_ADJUSTMENT = 0.127; // -0.5 = bottom, 0 = middle, 0.5 = top
const RADIUS = 26.5;

// Variables

const primary_cursor = world.entity();
world.add(primary_cursor, Components.VehicleCursor);
world.set(primary_cursor, Components.Latitude, 0);
world.set(primary_cursor, Components.Longitude, PI);
let default_cursor_locked = false;
const current_camera = Workspace.CurrentCamera as Camera;
const lock_aiming_drives_input = ReplicatedStorage.FindFirstChild("client")
	?.FindFirstChild("inputs")
	?.FindFirstChild("vehicle")
	?.FindFirstChild("lock-aiming-drives") as InputAction;
const query = world
	.query(Components.Longitude, Components.Latitude, Components.Priority)
	.with(Components.VehicleCursor);

// Functions

function toggle_default_cursor(lock: boolean = !default_cursor_locked) {
	function lock_default_cursor() {
		UserInputService.MouseBehavior = Enum.MouseBehavior.LockCenter;
		UserInputService.MouseIconEnabled = false;
		GamepadService.DisableGamepadCursor();
	}

	function unlock_default_cursor() {
		UserInputService.MouseBehavior = Enum.MouseBehavior.Default;
		UserInputService.MouseIconEnabled = true;
		GamepadService.EnableGamepadCursor(undefined);
	}

	if (lock === default_cursor_locked) return;

	if (lock) lock_default_cursor();
	else unlock_default_cursor();

	default_cursor_locked = lock;
}

function is_camera_locked(): boolean {
	return lock_aiming_drives_input.GetState() as boolean;
}

// System

// TODO: Create secondary cursor. When cursor locked, primary cursor doesnt move and invisible secondary cursor takes over. Then go back to primary upon unlock

function system(world: Jecs.World) {
	// Variables
	const vehicle = world.get(Components.CurrentVehicle, Components.CurrentVehicle);
	const delta = world.get(Components.Camera, Components.Delta);
	const camera = world.get(Components.VehicleCamera, Components.VehicleCamera);
	const focus_part = camera !== undefined ? world.get(camera, Components.Focus) : undefined;

	if (!typeIs(delta, "Vector2")) return;
	if (focus_part === undefined) return;

	for (let [e, longitude, latidude, priority] of query) {
		// Get the cursor frame
		let vehicle_cursor_frame = world.get(primary_cursor, Components.Model) as Frame | undefined;
		if (vehicle_cursor_frame === undefined) {
			vehicle_cursor_frame = Players.LocalPlayer.FindFirstChild("PlayerGui")
				?.FindFirstChild("VehicleGui")
				?.FindFirstChild("VehicleCursor") as Frame | undefined;

			if (vehicle_cursor_frame === undefined) return;
			world.set(primary_cursor, Components.Model, vehicle_cursor_frame);
		}

		// Enable / disable the cursor
		if (vehicle === undefined) {
			vehicle_cursor_frame.Visible = false;
			toggle_default_cursor(false);
			return;
		} else {
			vehicle_cursor_frame.Visible = true;
			toggle_default_cursor(true);
		}

		// Calculate latitude & longitude
		longitude = (longitude - delta.X * CURSOR_SENSITIVITY) % (2 * PI);
		latidude = math.clamp(latidude - delta.Y * CURSOR_SENSITIVITY, MIN_LATITUDE, MAX_LATITUDE);

		// Calculate the cursor's world position
		const focus = focus_part.Position;
		const focus_offset = new Vector3(
			math.sin(longitude) * math.cos(latidude),
			math.sin(latidude),
			math.cos(longitude) * math.cos(latidude),
		).mul(RADIUS);
		const cursor_world_position = focus.add(focus_offset);
		world.set(primary_cursor, Components.Transform, new CFrame(cursor_world_position));

		// Calculate the cursor's screen position
		if (!is_camera_locked()) {
			const [temp] = current_camera.WorldToViewportPoint(cursor_world_position);
			const cursor_screen_position = UDim2.fromOffset(
				temp.X,
				temp.Y - CURSOR_SCREEN_ADJUSTMENT * current_camera.ViewportSize.Y,
			);
			world.set(primary_cursor, Components.ScreenPosition, cursor_screen_position);
		}
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
