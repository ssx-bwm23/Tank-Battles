import * as Jecs from "@rbxts/jecs";
import Replecs from "@rbxts/replecs";
import { PhysicsService } from "@rbxts/services";
import Components from "server/storage/components";

export default class Panzer4H {
	public entity: Jecs.Entity;
	public model: Model;
	public id: string;
	private static id_count: number = 0;

	public constructor(world: Jecs.World, player: Player, model_reference: Model) {
		const vehicle = world.entity();
		const driver_seat = world.entity();
		const gunner_seat = world.entity();
		const gunner_sight = world.entity();
		const horizontal_aiming_drive = world.entity();
		const vertical_aiming_drive = world.entity();

		const id = Panzer4H.generate_id();
		const model = model_reference.Clone();
		const seats: Jecs.Entity[] = [];
		const gunner_sights: Jecs.Entity[] = [];
		const seats_folder = model.FindFirstChild("Seats") as Folder;
		const driver_seat_model = seats_folder.FindFirstChild("DriverSeat") as VehicleSeat;
		const gunner_seat_model = seats_folder.FindFirstChild("GunnerSeat") as VehicleSeat;
		const gunner_sight_model = model.FindFirstChild("GunnerSight") as Model;
		const horizontal_aiming_drive_hinge = (model.FindFirstChild("HorizontalAimingDrive") as ObjectValue)
			.Value as HingeConstraint;
		const vertical_aiming_drive_hinge = (model.FindFirstChild("VerticalAimingDrive") as ObjectValue)
			.Value as HingeConstraint;

		world.set(driver_seat, Jecs.Name, `${id} DriverSeat`);
		world.set(driver_seat, Components.Model, driver_seat_model);
		world.add(driver_seat, Components.VehicleSeat);
		world.add(driver_seat, Jecs.pair(Jecs.ChildOf, vehicle));
		world.add(driver_seat, Components.DriverSeat);
		world.set(driver_seat, Replecs.Networked, undefined);
		world.set(driver_seat, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
		world.set(driver_seat, Jecs.pair(Replecs.Reliable, Components.Model), undefined);
		world.set(driver_seat, Jecs.pair(Replecs.Reliable, Components.VehicleSeat), undefined);
		world.set(driver_seat, Jecs.pair(Replecs.Relation, Jecs.ChildOf), undefined);
		world.set(driver_seat, Jecs.pair(Replecs.Reliable, Components.DriverSeat), undefined);

		world.set(gunner_sight, Jecs.Name, `${id} GunnerSight`);
		world.set(gunner_sight, Components.Model, gunner_sight_model);
		world.add(gunner_sight, Components.VehicleSight);
		world.add(gunner_sight, Jecs.pair(Jecs.ChildOf, gunner_seat));
		world.set(gunner_sight, Components.FOV, 50);
		world.set(gunner_sight, Replecs.Networked, undefined);
		world.set(gunner_sight, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
		world.set(gunner_sight, Jecs.pair(Replecs.Reliable, Components.Model), undefined);
		world.set(gunner_sight, Jecs.pair(Replecs.Reliable, Components.VehicleSight), undefined);
		world.set(gunner_sight, Jecs.pair(Replecs.Relation, Jecs.ChildOf), undefined);
		world.set(gunner_sight, Jecs.pair(Replecs.Reliable, Components.FOV), undefined);
		gunner_sights.push(gunner_sight);

		world.set(gunner_seat, Jecs.Name, `${id} GunnerSeat`);
		world.set(gunner_seat, Components.Model, gunner_seat_model);
		world.add(gunner_seat, Components.VehicleSeat);
		world.add(gunner_seat, Jecs.pair(Jecs.ChildOf, vehicle));
		world.set(gunner_seat, Components.Sights, gunner_sights);
		world.set(gunner_seat, Replecs.Networked, undefined);
		world.set(gunner_seat, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
		world.set(gunner_seat, Jecs.pair(Replecs.Reliable, Components.Model), undefined);
		world.set(gunner_seat, Jecs.pair(Replecs.Reliable, Components.VehicleSeat), undefined);
		world.set(gunner_seat, Jecs.pair(Replecs.Relation, Jecs.ChildOf), undefined);
		world.set(gunner_seat, Jecs.pair(Replecs.Reliable, Components.Sights), undefined);

		seats.push(driver_seat, gunner_seat);

		world.add(vehicle, Components.Vehicle);
		world.set(vehicle, Components.VehicleType, "Panzer4H");
		world.set(vehicle, Jecs.Name, id);
		world.set(vehicle, Components.Owner, player);
		world.set(vehicle, Components.Model, model);
		world.set(vehicle, Components.Seats, seats);
		world.set(vehicle, Replecs.Networked, undefined);
		world.set(vehicle, Jecs.pair(Replecs.Reliable, Components.Vehicle), undefined);
		world.set(vehicle, Jecs.pair(Replecs.Reliable, Components.VehicleType), undefined);
		world.set(vehicle, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
		// world.set(vehicle, Jecs.pair(Replecs.Reliable, Components.Owner), undefined);
		world.set(vehicle, Jecs.pair(Replecs.Reliable, Components.Model), undefined);
		world.set(vehicle, Jecs.pair(Replecs.Reliable, Components.Seats), undefined);

		const left_wheels_folder = model.FindFirstChild("LeftTrack") as Folder;
		const right_wheels_folder = model.FindFirstChild("RightTrack") as Folder;
		for (const wheel_model of left_wheels_folder.GetChildren()) {
			if (!wheel_model.IsA("BasePart")) continue;

			const wheel_entity = world.entity();
			world.set(wheel_entity, Jecs.Name, `${id} ${wheel_model.Name}L`);
			world.set(wheel_entity, Components.Model, wheel_model);
			world.add(wheel_entity, Components.TrackWheel);
			world.add(wheel_entity, Components.WheelSideLeft);
			world.add(wheel_entity, Jecs.pair(Jecs.ChildOf, vehicle));
			world.set(wheel_entity, Replecs.Networked, undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Components.Model), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Components.TrackWheel), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Components.WheelSideLeft), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Relation, Jecs.ChildOf), undefined);
		}
		for (const wheel_model of right_wheels_folder.GetChildren()) {
			if (!wheel_model.IsA("BasePart")) continue;

			const wheel_entity = world.entity();
			world.set(wheel_entity, Jecs.Name, `${id} ${wheel_model.Name}R`);
			world.set(wheel_entity, Components.Model, wheel_model);
			world.add(wheel_entity, Components.TrackWheel);
			world.add(wheel_entity, Components.WheelSideRight);
			world.add(wheel_entity, Jecs.pair(Jecs.ChildOf, vehicle));
			world.set(wheel_entity, Replecs.Networked, undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Components.Model), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Components.TrackWheel), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Reliable, Components.WheelSideRight), undefined);
			world.set(wheel_entity, Jecs.pair(Replecs.Relation, Jecs.ChildOf), undefined);
		}

		world.set(horizontal_aiming_drive, Jecs.Name, `${id} HorizontalAimingDrive`);
		world.set(horizontal_aiming_drive, Components.Hinge, horizontal_aiming_drive_hinge);
		world.add(horizontal_aiming_drive, Components.AimingDrive);
		world.add(horizontal_aiming_drive, Components.Horizontal);
		world.add(horizontal_aiming_drive, Jecs.pair(Jecs.ChildOf, gunner_seat));
		world.set(horizontal_aiming_drive, Replecs.Networked, undefined);
		world.set(horizontal_aiming_drive, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
		world.set(horizontal_aiming_drive, Jecs.pair(Replecs.Reliable, Components.Hinge), undefined);
		world.set(horizontal_aiming_drive, Jecs.pair(Replecs.Reliable, Components.AimingDrive), undefined);
		world.set(horizontal_aiming_drive, Jecs.pair(Replecs.Reliable, Components.Horizontal), undefined);
		world.set(horizontal_aiming_drive, Jecs.pair(Replecs.Relation, Jecs.ChildOf), undefined);

		world.set(vertical_aiming_drive, Jecs.Name, `${id} VerticalAimingDrive`);
		world.set(vertical_aiming_drive, Components.Hinge, vertical_aiming_drive_hinge);
		world.add(vertical_aiming_drive, Components.AimingDrive);
		world.add(vertical_aiming_drive, Components.Vertical);
		world.add(vertical_aiming_drive, Jecs.pair(Jecs.ChildOf, gunner_seat));
		world.set(vertical_aiming_drive, Replecs.Networked, undefined);
		world.set(vertical_aiming_drive, Jecs.pair(Replecs.Reliable, Jecs.Name), undefined);
		world.set(vertical_aiming_drive, Jecs.pair(Replecs.Reliable, Components.Hinge), undefined);
		world.set(vertical_aiming_drive, Jecs.pair(Replecs.Reliable, Components.AimingDrive), undefined);
		world.set(vertical_aiming_drive, Jecs.pair(Replecs.Reliable, Components.Vertical), undefined);
		world.set(vertical_aiming_drive, Jecs.pair(Replecs.Relation, Jecs.ChildOf), undefined);

		this.entity = vehicle;
		this.model = model;
		this.id = id;
	}

	public static generate_id(): string {
		Panzer4H.id_count++;
		return `Panzer4H#${Panzer4H.id_count}`;
	}
}
