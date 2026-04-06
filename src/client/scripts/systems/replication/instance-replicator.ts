// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../../storage/components";
import { CollectionService } from "@rbxts/services";
import Replicator from "client/storage/replicator";

// Constants

const INSTANCE_WAIT_TIME = 0.5; // FIXME: Hacky wait for instance to fully load. I assume this is what causes the bug.

// Types

type Entity = Jecs.Entity;

type uuid = string;
type lookup = {
	instance?: Instance;
	entities: Record<Entity, Record<Entity, boolean>>;
};
type InstancesLookup = Record<uuid, lookup>;

// System

function system(world: Jecs.World) {
	world.set(Components.Model, Jecs.OnAdd, (entity, id, data) => {
		Replicator.after_replication(() => {
			if (data === undefined) {
				// warn(`Removing undefined Model component from ${world.get(entity, Jecs.Name)} (${entity})`);
				world.remove(entity, Components.Model);
			}
		});
	});

	world.set(Components.Hinge, Jecs.OnAdd, (entity, id, data) => {
		Replicator.after_replication(() => {
			if (data === undefined) {
				// warn(`Removing undefined Hinge component from ${world.get(entity, Jecs.Name)} (${entity})`);
				world.remove(entity, Components.Hinge);
			}
		});
	});

	const lookups: InstancesLookup = {};

	const onCollectionInstanceAdded = (instance: Instance) => {
		// print(`Instance added`, instance);
		const uuid = instance.GetAttribute("networked_uuid") as string;
		const lookup = lookups[uuid];

		if (lookup) {
			// The entity loaded before the instance, thus the lookup exists without the instance
			lookup.instance = instance;

			for (const [component, entities] of pairs(lookup.entities)) {
				for (const [entity] of pairs(entities)) {
					// Loop through all the entities that are waiting for this instance and set the component (Model) to the instance
					// The instance still hasn't fully loaded, so do hacky defer
					task.delay(INSTANCE_WAIT_TIME, () => {
						world.set(entity, component, instance);
					});

					// print(`[${world.get(entity, Jecs.Name)}] [${world.get(component, Jecs.Name)}] =`, instance);
				}
			}
		} else {
			// Ideal sitation - the instance loads before the entity
			lookups[uuid] = {
				instance,
				entities: {},
			};
		}
	};

	CollectionService.GetInstanceAddedSignal("networked").Connect(onCollectionInstanceAdded);

	for (const instance of CollectionService.GetTagged("networked")) {
		onCollectionInstanceAdded(instance);
	}

	CollectionService.GetInstanceRemovedSignal("networked").Connect((instance) => {
		const uuid = instance.GetAttribute("networked_uuid") as string;
		const lookup = lookups[uuid];

		if (lookup) {
			for (const [component, entities] of pairs(lookup.entities)) {
				for (const [entity] of pairs(entities)) {
					world.remove(entity, component);
				}
			}

			delete lookups[uuid];
		}
	});

	world.added(Components.NetworkedUUID, (entity, id, uuid) => {
		const component = Jecs.pair_second(world, id as Jecs.Pair);

		if (!lookups[uuid]) {
			// This happens when the instance hasn't loaded on the client yet
			lookups[uuid] = { entities: {} };
		}

		if (!lookups[uuid].entities[component]) {
			lookups[uuid].entities[component] = {};
		}

		lookups[uuid].entities[component][entity] = true;

		const instance = lookups[uuid].instance;
		if (instance) {
			// The instance still hasn't fully loaded, so do hacky defer
			task.delay(INSTANCE_WAIT_TIME, () => {
				world.set(entity, component, instance);
			});

			// print(`[${world.get(entity, Jecs.Name)}] [${world.get(c_instance, Jecs.Name)}] =`, instance);
		}
	});

	world.removed(Components.NetworkedUUID, (entity, id) => {
		const uuid = world.get(entity, id);
		const c_instance = Jecs.pair_second(world, id as Jecs.Pair);

		const lookup = uuid !== undefined ? lookups[uuid] : undefined;
		const subLookup = lookup?.entities[c_instance];

		if (subLookup) {
			delete subLookup[entity];
		}

		world.remove(entity, c_instance);
	});
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: Planck.Phase.PreStartup,
};

export = system_table;
