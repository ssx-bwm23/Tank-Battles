// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../../storage/components";
import { Players, ReplicatedStorage } from "@rbxts/services";
import world from "shared/storage/world";

// Variables

const player = Players.LocalPlayer;
const sight_action = ReplicatedStorage.FindFirstChild("client")
	?.FindFirstChild("inputs")
	?.FindFirstChild("vehicle")
	?.FindFirstChild("sight") as InputAction;

const [button_pressed] = Planck.onEvent(sight_action.Pressed);

const camera = world.entity();
world.add(camera, Jecs.pair(Components.Sink, Components.Transform));
world.set(camera, Components.CameraType, Enum.CameraType.Scriptable);
world.add(camera, Components.Camera);
world.set(camera, Components.Priority, 2);

// System

function system(world: Jecs.World) {
	const character = player.Character;
	const humanoid = character?.FindFirstChildWhichIsA("Humanoid");
	const seat_part = humanoid?.SeatPart;
	const seat_entity = seat_part?.GetAttribute("Entity") as Jecs.Entity | undefined;
	const sights = seat_entity !== undefined ? world.get(seat_entity, Components.Sights) : undefined;
	const sight = sights !== undefined ? sights[0] : undefined; // TODO: Get selected sight instead of first sight
	const sight_fov = sight !== undefined ? world.get(sight, Components.FOV) : undefined;
	const vehicle_camera = world.get(Components.VehicleCamera, Components.VehicleCamera);
	let in_sight = sight_action.GetState() as boolean;
	in_sight = in_sight && sight !== undefined;

	if (vehicle_camera === undefined) return;

	if (in_sight) {
		// Add vignette
		// Add sight image
		// Set transform
		if (sight_fov !== undefined) world.set(camera, Components.FOV, sight_fov);
		world.add(camera, Components.Enabled);
	} else {
		// Remove vignette
		// Remove sight image
		world.remove(camera, Components.Enabled);
	}

	// const q = world.query(Jecs.pair(Jecs.ChildOf, seat_entity as Jecs.Entity)).with(Components.VehicleSight); // TODO: Use this instead of sights?
	// for (const [entity] of q) {
	// }
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	runConditions: [button_pressed],
};

export = system_table;
