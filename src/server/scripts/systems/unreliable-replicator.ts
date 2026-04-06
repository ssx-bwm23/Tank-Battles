// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import Replicator from "server/storage/replicator";
import { ReplicatedStorage } from "@rbxts/services";

// Constants

const REPLICATION_FREQUENCY = 0.1;

// Variables

const remotes = ReplicatedStorage.FindFirstChild("shared")?.FindFirstChild("storage")?.FindFirstChild("remotes");
const unreliable_network_update = remotes?.FindFirstChild("unreliable-network-update") as RemoteEvent;

// System

function system(world: Jecs.World) {
	for (const [player, buf, variants] of Replicator.collect_unreliable()) {
		unreliable_network_update.FireClient(player, buf, variants);
	}
}

// Export

const system_table: Planck.System<[Jecs.World]> = {
	name: script.Name,
	system: system,
	runConditions: [Planck.timePassed(REPLICATION_FREQUENCY)],
};

export = system_table;
