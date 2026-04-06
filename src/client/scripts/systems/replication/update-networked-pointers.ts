// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import replicator from "../../storage/replicator";
import Tracker from "shared/storage/tracker";

// Functions

function get_components(world: Jecs.World, entity: Jecs.Entity) {
	return Jecs.record(world, entity).archetype.types;
}

function update_pointers(world: Jecs.World, entity: Jecs.Entity) {
	// Find if entity has any components that store entities, and change the server entity to point to the client entity
	for (const component of get_components(world, entity)) {
		if (!world.has(component, Components.HoldsEntity)) continue;

		const server_value = world.get(entity, component);

		// For when server_value is the entity
		if (typeIs(server_value, "number")) {
			const client_entity = replicator.get_client_entity(server_value);
			if (client_entity !== undefined) {
				world.set(entity, component, client_entity);
			}
		}

		// For when server_value is an object containing entities
		if (typeIs(server_value, "table")) {
			const hack = server_value as Map<any, any>;

			for (const [k, v] of pairs(hack)) {
				if (!typeIs(v, "number")) continue;

				const client_entity = replicator.get_client_entity(v);

				if (client_entity !== undefined) {
					hack.set(k, client_entity);
				}
			}

			world.set(entity, component, hack);
		}
	}
}

// System

function system(world: Jecs.World) {
	// When an entity is replicated, update its pointers and add the networked tag
	replicator.added((entity) => {
		replicator.after_replication(() => {
			update_pointers(world, entity);
			world.add(entity, Components.Networked);
		});
	});

	// Whenever the value of a component that holds an entity changes, if the entity has been networked update its pointers
	for (const [component] of world.query(Components.HoldsEntity)) {
		Tracker.onChange(component, (entity) => {
			if (!world.has(entity, Components.Networked)) return;

			world.add(entity, Jecs.pair(Components.IgnoreChanges, component));
			update_pointers(world, entity);
			world.remove(entity, Jecs.pair(Components.IgnoreChanges, component));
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
