// Dependencies

import * as Jecs from "@rbxts/jecs";
import World from "./world";
import Replecs from "@rbxts/replecs";
import { MoveMode, OrientationMoveTool, PositionMoveTool, VehicleType } from "./shared-types";

// Functions

function component<T>(...tags: Jecs.Tag[]): Jecs.Entity<T> {
	const id = World.component<T>();

	for (const tag of tags) {
		World.add(id, tag);
	}

	return id;
}

function tag(...tags: Jecs.Tag[]): Jecs.Tag {
	const id = World.entity();

	for (const tag of tags) {
		World.add(id, tag);
	}

	return id;
}

function add_jecs_components() {
	World.add(Jecs.Name, Replecs.Shared);
	// World.add(Jecs.ChildOf, Replecs.Shared);
}

// Components

const HoldsEntity = tag(Replecs.Shared);

const SharedComponents = {
	// Vehicle
	Vehicle: tag(Replecs.Shared),
	VehicleType: component<VehicleType>(Replecs.Shared),
	VehicleSeat: tag(Replecs.Shared),
	Owner: component<Player>(),
	Seats: component<Jecs.Entity[]>(Replecs.Shared, HoldsEntity),
	DriverSeat: tag(Replecs.Shared),
	VehicleSight: tag(Replecs.Shared),
	Sights: component<Jecs.Entity[]>(Replecs.Shared, HoldsEntity),
	Wheel: tag(Replecs.Shared),
	TrackWheel: tag(Replecs.Shared),
	Tyre: tag(Replecs.Shared),
	WheelSideRight: tag(Replecs.Shared),
	WheelSideLeft: tag(Replecs.Shared),
	Engine: component<Jecs.Entity>(Replecs.Shared, HoldsEntity),
	Transmission: component<Jecs.Entity>(Replecs.Shared, HoldsEntity),
	Health: component<number>(Replecs.Shared),
	Fuel: component<number>(Replecs.Shared),
	AimingDrive: tag(Replecs.Shared),
	Horizontal: tag(Replecs.Shared),
	Vertical: tag(Replecs.Shared),

	// General
	HoldsEntity: HoldsEntity,
	Networked: tag(),
	LastUpdated: component<number>(),
	Model: component<Instance>(Replecs.Shared),
	Seed: component<number>(Replecs.Shared),
	GameTime: component<number>(Replecs.Shared),
	Previous: tag(),
	TrackPrevious: tag(),
	OnChangeHooks: component<((entity: Jecs.Entity, value: any, previous?: any) => void)[]>(),
	IgnoreChanges: tag(),
	TrackLastUpdated: tag(),
	StartOffset: component<number>(),
	Transform: component<CFrame>(),
	MoveMode: component<MoveMode>(),
	PositionMoveTool: component<PositionMoveTool>(),
	OrientationMoveTool: component<OrientationMoveTool>(),
	Speed: component<number>(),
	Timestamp: component<number>(),
	Delta: component<number | Vector2>(),
	Latitude: component<number>(),
	Longitude: component<number>(),
	Enabled: tag(),
	Priority: component<number>(),
	NetworkedUUID: component<string>(Replecs.Shared),
	Radius: component<number>(),
	FOV: component<number>(Replecs.Shared),
	Sink: tag(),
	Hinge: component<HingeConstraint>(Replecs.Shared),
	Checked: tag(), // Used by store-entity-in-model
};

// Replecs

for (const [name, component] of pairs(SharedComponents)) {
	World.set(component, Jecs.Name, name);
}

add_jecs_components();

// Export

export = SharedComponents;
