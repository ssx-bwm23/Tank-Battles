// Dependencies

import { ReplicatedStorage, ServerScriptService } from "@rbxts/services";
import Startup from "shared/storage/startup";
import { System } from "shared/storage/shared-types";
import Replicator from "../storage/replicator";
import "shared/storage/shared-components"; // Need to initialise these
import "server/storage/components";

// Variables

const server = ServerScriptService.FindFirstChild("server") as Folder;
const server_systems_folder = server.FindFirstChild("systems") as Folder;

const shared_systems_folder = ReplicatedStorage.FindFirstChild("shared")
	?.FindFirstChild("scripts")
	?.FindFirstChild("systems") as Folder;
const systems: System[] = [];

const remotes = ReplicatedStorage.FindFirstChild("shared")?.FindFirstChild("storage")?.FindFirstChild("remotes");
const get_world_state = remotes?.FindFirstChild("get-world-state") as RemoteFunction;

// Functions

function add_systems(folder: Folder) {
	for (const system_module of folder.GetDescendants()) {
		if (!system_module.IsA("ModuleScript")) continue;

		const system = require(system_module) as System;
		systems.push(system);
	}
}

function init_replecs() {
	Replicator.init();

	get_world_state.OnServerInvoke = (player) => {
		Replicator.mark_player_ready(player);
		return Replicator.get_full(player);
	};
}

// Main

init_replecs();

add_systems(server_systems_folder);
add_systems(shared_systems_folder);
Startup(systems);
