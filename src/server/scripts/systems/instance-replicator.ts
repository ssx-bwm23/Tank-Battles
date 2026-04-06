// Dependencies

import * as Planck from "@rbxts/planck";
import * as PlanckRunService from "@rbxts/planck-runservice";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import Replecs from "@rbxts/replecs";
import { CollectionService, HttpService } from "@rbxts/services";
import world from "shared/storage/world";

// Variables

const generated_ids = new Map<Instance, string>();
const component_list = [Components.Model, Components.Hinge];
const queries = new Map<Jecs.Entity, query[]>();

// Types

type query = Jecs.CachedQuery<[Jecs.Entity<Instance>, Jecs.Pair<Replecs.MemberFilter, Instance>]>;

// Main

for (const component of component_list) {
	const reliable_query = world
		.query(component, Jecs.pair(Replecs.Reliable, component))
		.with(Replecs.Networked)
		.without(Jecs.pair(Components.NetworkedUUID, component), Jecs.pair(Replecs.Unreliable, component))
		.cached();

	const unreliable_query = world
		.query(component, Jecs.pair(Replecs.Unreliable, component))
		.with(Replecs.Networked)
		.without(Jecs.pair(Components.NetworkedUUID, component), Jecs.pair(Replecs.Reliable, component))
		.cached();

	queries.set(component, [reliable_query, unreliable_query]);
}

// System

/**
 * Loop through all instances that haven't been run on yet and set their UUID attribute & set entity network components
 */
function system(world: Jecs.World) {
	for (const [component, queries_] of pairs(queries)) {
		for (const query of queries_) {
			for (const [entity, instance, member_filter] of query) {
				let uuid = generated_ids.get(instance); // Could also just do GetAttribute

				if (uuid === undefined) {
					uuid = HttpService.GenerateGUID();
					generated_ids.set(instance, uuid);
					instance.Destroying.Once(() => {
						generated_ids.delete(instance);
					});
				}

				world.set(entity, Jecs.pair(Components.NetworkedUUID, component), uuid);
				world.set(entity, Jecs.pair(Replecs.Relation, Components.NetworkedUUID), member_filter);
				instance.SetAttribute("networked_uuid", uuid);
				CollectionService.AddTag(instance, "networked");
			}
		}
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: PlanckRunService.Phases.PreUpdate,
};

export = system_table;
