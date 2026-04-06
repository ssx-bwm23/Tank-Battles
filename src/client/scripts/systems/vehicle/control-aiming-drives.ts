// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { Workspace } from "@rbxts/services";
import { get_seat_player_is_in } from "shared/scripts/utilities/vehicle";

// Variables

const current_camera = Workspace.CurrentCamera as Camera;

// System

function system(world: Jecs.World) {
	const vehicle = world.get(Components.CurrentVehicle, Components.CurrentVehicle);
	if (vehicle === undefined) return;

	const seat = get_seat_player_is_in();
	if (seat === undefined) return;
	const vehicle_cursor = world.get(Components.VehicleCursor, Components.VehicleCursor);
	const cursor_position =
		vehicle_cursor !== undefined ? world.get(vehicle_cursor, Components.ScreenPosition) : undefined;
	const server_model = world.get(vehicle, Components.Model);
	const client_model = world.get(vehicle, Components.ClientModel);

	if (vehicle_cursor === undefined) return;
	if (cursor_position === undefined) return;

	const raycast_params = new RaycastParams();
	if (client_model !== undefined) raycast_params.AddToFilter(client_model);
	if (server_model !== undefined) raycast_params.AddToFilter(server_model);
	raycast_params.FilterType = Enum.RaycastFilterType.Exclude;

	// Get all aiming drives attached to this seat
	const horizontal_aiming_drives = world
		.query(Components.Hinge)
		.with(Jecs.pair(Jecs.ChildOf, seat), Components.AimingDrive, Components.Horizontal);
	const vertical_aiming_drives = world
		.query(Components.Hinge)
		.with(Jecs.pair(Jecs.ChildOf, seat), Components.AimingDrive, Components.Vertical);

	// Find where to aim at
	const ray = current_camera.ViewportPointToRay(cursor_position.X.Offset, cursor_position.Y.Offset);
	const result = Workspace.Raycast(ray.Origin, ray.Direction.mul(10_000), raycast_params);
	const barrel_target = result?.Position || ray.Origin.add(ray.Direction.mul(10_000));

	// Apply to aiming drives
	if (horizontal_aiming_drives !== undefined) {
		for (const [entity, hinge] of horizontal_aiming_drives) {
			const attachment0 = hinge.Attachment0 as Attachment;
			const direction = barrel_target.sub((hinge.Attachment0 as Attachment).WorldPosition);

			const horizontal_angle =
				math.deg(math.atan2(direction.X, -direction.Z)) +
				attachment0.WorldOrientation.Y -
				attachment0.Orientation.Y;

			hinge.TargetAngle = horizontal_angle;
		}
	}

	if (vertical_aiming_drives !== undefined) {
		for (const [entity, hinge] of vertical_aiming_drives) {
			const attachment0 = hinge.Attachment0 as Attachment;
			const direction = barrel_target.sub((hinge.Attachment0 as Attachment).WorldPosition);
			const horizontal_distance = math.sqrt(direction.X ** 2 + direction.Z ** 2);

			const vertical_angle =
				math.deg(math.atan2(direction.Y, horizontal_distance)) +
				attachment0.WorldOrientation.X -
				attachment0.Orientation.X;

			hinge.TargetAngle = vertical_angle;
		}
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
