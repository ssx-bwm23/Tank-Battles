import SharedComponents from "shared/storage/shared-components";
import World from "shared/storage/world";
import * as Jecs from "@rbxts/jecs";

function component<T>(): Jecs.Entity<T> {
	return World.component<T>();
}

function tag(): Jecs.Tag {
	return World.entity();
}

const Components: Record<string, Jecs.Entity> = {}; //TODO: Remove the Record cast once a component is added

for (const [name, component] of pairs(Components)) {
	World.set(component, Jecs.Name, tostring(name));
}

export = { ...SharedComponents, ...Components };
