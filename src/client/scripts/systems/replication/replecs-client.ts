// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import Replicator from "client/storage/replicator";
import { ReplicatedStorage } from "@rbxts/services";

// Variables

const remotes = ReplicatedStorage.FindFirstChild("shared")
	?.FindFirstChild("storage")
	?.FindFirstChild("remotes") as Folder;
const network_update = remotes.FindFirstChild("network-update") as RemoteEvent;
const unreliable_network_update = remotes.FindFirstChild("unreliable-network-update") as RemoteEvent;

// System

function system(world: Jecs.World) {
	network_update.OnClientEvent.Connect((buf: buffer, variants: defined[][]) => {
		Replicator.apply_updates(buf, variants);
	});

	unreliable_network_update.OnClientEvent.Connect((buf: buffer, variants: defined[][]) => {
		Replicator.apply_unreliable(buf, variants);
	});
}

// Export

const system_table: Planck.System<[Jecs.World]> = {
	name: script.Name,
	system: system,
	phase: Planck.Phase.Startup,
};

export = system_table;
