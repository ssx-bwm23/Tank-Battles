// Dependencies

import { ContextActionService, Players, RunService } from "@rbxts/services";
import * as Jabby from "@rbxts/jabby";
import Scheduler from "./scheduler";
import World from "./world";
import { System } from "./shared-types";
import * as Jecs from "@rbxts/jecs";
import Components from "./shared-components";

// Variables

const GROUP_ID = 34068876;
const DEVELOPER_RANK = 8;
const JABBY_KEYBIND = Enum.KeyCode.F4;
const model_query = World.query(Components.Model).cached();

// Functions

function add_systems(systems: System[]) {
	if (!systems.isEmpty()) {
		Scheduler.addSystems(systems);
	}
}

function get_entity_from_part(part: BasePart): LuaTuple<[Jecs.Entity, Part]> {
	for (const [entity, model] of model_query) {
		if (part === model) {
			return $tuple(entity, part as Part);
		}

		if (part.IsDescendantOf(model)) {
			return $tuple(entity, model as Part);
		}
	}

	return undefined!;
}

function is_player_developer(player: Player): boolean {
	return player.GetRankInGroupAsync(GROUP_ID) === DEVELOPER_RANK;
}

function init_jabby() {
	Jabby.register({
		applet: Jabby.applets.world,
		name: "Jecs World",
		configuration: {
			world: World,
			get_entity_from_part: get_entity_from_part,
		},
	});

	Jabby.set_check_function(is_player_developer);

	// Create widget if player has access to Jabby
	if (RunService.IsClient() && is_player_developer(Players.LocalPlayer)) {
		const client = Jabby.obtain_client();

		function createWidget(_: any, state: Enum.UserInputState) {
			if (state !== Enum.UserInputState.Begin) return;
			client.spawn_app(client.apps.home);
		}

		ContextActionService.BindAction("Open Jabby", createWidget, false, JABBY_KEYBIND);
	}
}

// Main

export = (systems: System[]) => {
	add_systems(systems);
	init_jabby();
};
