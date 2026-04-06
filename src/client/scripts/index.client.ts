// Dependencies

import { Players, ReplicatedStorage } from "@rbxts/services";
import Startup from "shared/storage/startup";
import Replicator from "../storage/replicator";
import { System } from "shared/storage/shared-types";
import "shared/storage/shared-components"; // Need to initialise these
import "client/storage/components";

// Variables

const client = Players.LocalPlayer.WaitForChild("PlayerScripts").WaitForChild("client") as Folder;
const client_systems_folder = client.WaitForChild("systems") as Folder;
const shared_systems_folder = ReplicatedStorage.WaitForChild("shared")
	.WaitForChild("scripts")
	.WaitForChild("systems") as Folder;
const systems: System[] = [];

const remotes = ReplicatedStorage.WaitForChild("shared").WaitForChild("storage").WaitForChild("remotes");
const get_world_state = remotes.WaitForChild("get-world-state") as RemoteFunction;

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
	task.defer(() => {
		Replicator.apply_full(get_world_state.InvokeServer());
	});
}

// Main

init_replecs();

add_systems(client_systems_folder);
add_systems(shared_systems_folder);
Startup(systems);
