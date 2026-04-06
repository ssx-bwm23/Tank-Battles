// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { Players } from "@rbxts/services";
import world from "shared/storage/world";
import { get_driver_seat } from "shared/scripts/utilities/vehicle";

// Variables

const vehicle_query = world.query(Components.Model).with(Components.Vehicle).cached();

// System

function system(world: Jecs.World) {
	for (const [vehicle, model] of vehicle_query) {
		if (!model.IsA("Model")) continue;
		const primary_part = model.PrimaryPart;
		if (primary_part === undefined) continue;
		const owner = world.get(vehicle, Components.Owner);

		const driver_seat = get_driver_seat(vehicle);
		if (driver_seat === undefined) {
			primary_part.SetNetworkOwner(owner);
			continue;
		}

		const driver_seat_model = world.get(driver_seat, Components.Model) as VehicleSeat | undefined;
		const occupant = driver_seat_model?.Occupant;
		if (occupant === undefined) {
			primary_part.SetNetworkOwner(owner);
			continue;
		}

		const driver = Players.GetPlayerFromCharacter(occupant.Parent);
		primary_part.SetNetworkOwner(driver ? driver : owner);
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
