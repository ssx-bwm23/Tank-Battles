// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { UserInputService } from "@rbxts/services";
const UserGameSettings = UserSettings().GetService("UserGameSettings");

// Variables

const CONTROLLER_SENSITIVITY = 50;
const TOUCH_SENSITIVITY = 15;
const MOUSE_SENSITIVITY = 2;
const DEADZONE = 0.1;

const thumbstick2 = UserInputService.GetGamepadState(Enum.UserInputType.Gamepad1)[17];
const [has_new_event, get_values] = Planck.onEvent(UserInputService.TouchMoved);

// Functions

function get_sensitivity(): number {
	if (UserInputService.PreferredInput === Enum.PreferredInput.KeyboardAndMouse) {
		return UserGameSettings.MouseSensitivity;
	}

	if (UserInputService.PreferredInput === Enum.PreferredInput.Gamepad) {
		return UserGameSettings.GamepadCameraSensitivity;
	}

	return 1;
}

// System

function system(world: Jecs.World) {
	if (UserInputService.PreferredInput === Enum.PreferredInput.KeyboardAndMouse) {
		world.set(Components.Camera, Components.Delta, UserInputService.GetMouseDelta().mul(MOUSE_SENSITIVITY));
		return;
	}

	if (UserInputService.PreferredInput === Enum.PreferredInput.Gamepad) {
		const raw_position = new Vector2(thumbstick2.Position.X, -thumbstick2.Position.Y);
		const position = new Vector2(
			math.abs(raw_position.X) >= DEADZONE ? raw_position.X : 0,
			math.abs(raw_position.Y) >= DEADZONE ? raw_position.Y : 0,
		);
		world.set(Components.Camera, Components.Delta, position.mul(get_sensitivity()).mul(CONTROLLER_SENSITIVITY));
		return;
	}

	if (UserInputService.PreferredInput === Enum.PreferredInput.Touch) {
		for (const [i, input, gameProcessedEvent] of get_values()) {
			if (gameProcessedEvent) continue;
			world.set(
				Components.Camera,
				Components.Delta,
				new Vector2(input.Delta.X, input.Delta.Y).mul(TOUCH_SENSITIVITY),
			);
		}
	}
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
