// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "shared/storage/shared-components";
import world from "shared/storage/world";

// Variables

const component_query = world.query(Jecs.Component).cached();
const seen_components = new Set<Jecs.Entity>();

// System

/**
 * Whenever the value of a component changes on an entity, it will call all the "OnChange" callbacks associated with that component
 * @param world the world the system runs in
 */
function system(world: Jecs.World) {
	for (const [component] of component_query) {
		// FIXME: For some reason the query can get the same component up to 2 times
		if (seen_components.has(component)) continue;
		else seen_components.add(component);

		world.changed(component, (entity, _, value) => {
			if (world.has(entity, Jecs.pair(Components.IgnoreChanges, component))) return;

			const on_change_hooks = world.get(component, Components.OnChangeHooks) || [];
			const previous = world.get(entity, Jecs.pair(Components.Previous, component));

			for (const on_change of on_change_hooks) {
				on_change(entity, value, previous);
			}

			if (world.has(entity, Jecs.pair(Components.TrackPrevious, component))) {
				world.set(entity, Jecs.pair(Components.Previous, component), value);
			}

			if (world.has(entity, Jecs.pair(Components.TrackLastUpdated, component))) {
				world.set(entity, Jecs.pair(Components.LastUpdated, component), os.clock());
			}
		});
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: Planck.Phase.PreStartup,
};

export = system_table;
