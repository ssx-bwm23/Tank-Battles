// Dependencies

import * as Jecs from "@rbxts/jecs";
import { Players } from "@rbxts/services";
import Components from "shared/storage/shared-components";
import world from "shared/storage/world";

// Variables

const local_player = Players.LocalPlayer;

// Functions

export function get_driver_seat(vehicle: Jecs.Entity): Jecs.Entity | undefined {
	const seats = world.get(vehicle, Components.Seats);
	if (seats === undefined) return;

	for (const seat of seats) {
		if (world.has(seat, Components.DriverSeat)) {
			return seat;
		}
	}
}

export function get_seat_player_is_in(player: Player = local_player): Jecs.Entity | undefined {
	const character = player.Character;
	const humanoid = character?.FindFirstChildOfClass("Humanoid");
	const seat_part = humanoid?.SeatPart;

	if (seat_part === undefined) return;
	const seat_entity = seat_part.GetAttribute("Entity");
	if (!typeIs(seat_entity, "number")) return;

	if (world.contains(seat_entity as Jecs.Entity)) {
		return seat_entity as Jecs.Entity;
	}
}
