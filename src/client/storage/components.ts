import * as Jecs from "@rbxts/jecs";
import SharedComponents from "shared/storage/shared-components";
import World from "shared/storage/world";

function component<T>(): Jecs.Entity<T> {
	return World.component<T>();
}

function tag(): Jecs.Tag {
	return World.entity();
}

const Components = {
	ClientModel: component<Instance>(),

	// Camera
	Camera: tag(),
	CameraType: component<Enum.CameraType>(),
	Focus: component<BasePart>(),
	VehicleCamera: component<Jecs.Entity>(),

	CurrentVehicle: component<Jecs.Entity>(),
	VehicleCursor: tag(),
	ScreenPosition: component<UDim2>(),
};

for (const [name, component] of pairs(Components)) {
	World.set(component, Jecs.Name, name);
}

export = { ...SharedComponents, ...Components };
