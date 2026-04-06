import * as Jecs from "@rbxts/jecs";
import Components from "shared/storage/shared-components";

type Callback<T> = (entity: Jecs.Entity, value: T, previous?: T) => void;

export default class Tracker {
	private world: Jecs.World;

	public constructor(world: Jecs.World) {
		this.world = world;
	}

	// public onAdded(component: Jecs.Entity<any>, callback: Callback) {}

	public onChange<T>(component: Jecs.Entity<T>, callback: Callback<T>) {
		let callbacks = this.world.get(component, Components.OnChangeHooks);
		if (callbacks === undefined) callbacks = [];

		const index = callbacks.size();
		callbacks.push(callback);

		this.world.set(component, Components.OnChangeHooks, callbacks);

		return () => {
			callbacks.remove(index);

			if (callbacks.isEmpty()) {
				this.world.remove(component, Components.OnChangeHooks);
			}
		};
	}

	// public onRemoved(component: Jecs.Entity<any>, callback: Callback) {}
}
