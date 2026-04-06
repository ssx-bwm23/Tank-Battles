// Dependencies

import * as Planck from "@rbxts/planck";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { Players, UserInputService } from "@rbxts/services";
import world from "shared/storage/world";
import { get_driver_seat } from "shared/scripts/utilities/vehicle";
import scheduler from "shared/storage/scheduler";

// Constants

const IDLE_RPM = 650;
const MAX_RPM = 3000;
const UPSHIFT_RPM = 2800;
const DOWNSHIFT_RPM = 1600;
const SHIFT_COOLDOWN = 0.4;
const GEAR_RATIOS = [-14, 0, 15.4, 10.2, 7.15, 4.86, 3.16, 2.11];
const NEUTRAL_INDEX = 1;
const FINAL_DRIVE = 4;
const DRAG = 0;
const WHEEL_RADIUS = 2;
const BRAKE_TORQUE = math.huge;
const TRANSMISSION_EFFICIENCY = 0.85;
const REV_SPEED = 5000;
const ARTIFICIAL_TORQUE_MULTIPLIER = 20;
const COASTING_TORQUE = 10_000;
const CLUTCH_LOCK_SPEED = 1;

// Variables

const player = Players.LocalPlayer;
let selected_gear = NEUTRAL_INDEX;
let shift_cooldown_timer = 0;
let engine_rpm = 0;
let clutch = 0; // 1 = clutch fully down

// Functions

function get_vehicle_player_is_driving(): Jecs.Entity | undefined {
	const character = player.Character;
	const humanoid = character?.FindFirstChildWhichIsA("Humanoid");
	const humanoid_seat_part = humanoid?.SeatPart;
	if (humanoid_seat_part === undefined) return;

	const current_vehicle = world.get(Components.CurrentVehicle, Components.CurrentVehicle);
	const driver_seat = current_vehicle !== undefined ? get_driver_seat(current_vehicle) : undefined;
	const driver_seat_model = driver_seat !== undefined ? world.get(driver_seat, Components.Model) : undefined;

	if (driver_seat_model === undefined) return;

	if (humanoid_seat_part === driver_seat_model) {
		return current_vehicle;
	}
}

function torque_curve(engine_rpm: number): number {
	// const peak = 0.67;
	// const width = 0.35;
	// const x = (normalised_rpm - peak) / width;
	// const torque = math.exp(-x * x);
	// return torque;
	//
	// return 300 + math.sin((engine_rpm / MAX_RPM) * math.pi) * 200;
	//
	// const peak_torque_rpm = 2000;
	// const max_torque = 780;

	// if (engine_rpm <= peak_torque_rpm) {
	// 	const x = (engine_rpm - IDLE_RPM) / (peak_torque_rpm - IDLE_RPM);
	// 	return max_torque * math.sin((math.pi / 2) * x);
	// }

	// const drop = (0.05 * (engine_rpm - peak_torque_rpm)) / (MAX_RPM - peak_torque_rpm);
	// return max_torque * (1 - drop);

	if (engine_rpm < 650) {
		return 0;
	}

	if (engine_rpm >= 650 && engine_rpm < 1200) {
		return math.lerp(0, 500, (engine_rpm - 650) / (1200 - 650));
	}

	if (engine_rpm >= 1200 && engine_rpm < 1600) {
		return math.lerp(500, 700, (engine_rpm - 1200) / (1600 - 1200));
	}

	if (engine_rpm >= 1600 && engine_rpm < 2000) {
		return math.lerp(700, 780, (engine_rpm - 1600) / (2000 - 1600));
	}

	if (engine_rpm >= 2000 && engine_rpm < 2500) {
		return math.lerp(780, 760, (engine_rpm - 2000) / (2500 - 2000));
	}

	if (engine_rpm >= 2500 && engine_rpm < 3000) {
		return math.lerp(760, 740, (engine_rpm - 2500) / (3000 - 2500));
	}

	return 740;

	// return (engine_rpm / MAX_RPM) * 800;
}

function get_wheel_parts(query: Jecs.Query<[Jecs.Entity<Instance>]>) {
	const parts: BasePart[] = [];

	for (const [_, wheel_model] of query) {
		parts.push(wheel_model as BasePart);
	}

	return parts;
}

function get_wheels(wheel_parts: BasePart[]) {
	const constraints: CylindricalConstraint[] = [];

	for (const part of wheel_parts) {
		const constraint = part.FindFirstChildWhichIsA("CylindricalConstraint");
		if (constraint) {
			constraints.push(constraint);
		}
	}

	return constraints;
}

function upshift() {
	selected_gear = math.clamp(selected_gear + 1, 0, GEAR_RATIOS.size() - 1);
	print("Selected gear:", selected_gear - NEUTRAL_INDEX);
}

function downshift() {
	selected_gear = math.clamp(selected_gear - 1, 0, GEAR_RATIOS.size() - 1);
	print("Selected gear:", selected_gear - NEUTRAL_INDEX);
}

// prettier-ignore
function apply_forces(wheels: CylindricalConstraint[], brake: number, input: number, angular_velocity: number, torque: number) {
	const gear_ratio = GEAR_RATIOS[selected_gear];
	const total_ratio = gear_ratio * FINAL_DRIVE;

	for (const constraint of wheels) {
		if (brake > 0) {
			// Braking
			constraint.AngularVelocity = 0;
			constraint.MotorMaxTorque = brake * BRAKE_TORQUE;
		} else if (input !== 0 && gear_ratio !== 0) {
			// Driving
			// TODO: Change some stuff with input so steering works
			constraint.AngularVelocity = angular_velocity * input * math.sign(total_ratio);
			constraint.MotorMaxTorque = torque / wheels.size();
		} else {
			// Coasting
			constraint.AngularVelocity = 0;
			constraint.MotorMaxTorque = COASTING_TORQUE;
		}
	}
}

// System

UserInputService.InputBegan.Connect((input, gameProcessed) => {
	if (gameProcessed) return;

	if (input.KeyCode === Enum.KeyCode.E) upshift();
	if (input.KeyCode === Enum.KeyCode.Q) downshift();
});

function system(world: Jecs.World) {
	const vehicle = get_vehicle_player_is_driving();
	const driver_seat = vehicle !== undefined ? get_driver_seat(vehicle) : undefined;
	const driver_seat_model = driver_seat !== undefined ? world.get(driver_seat, Components.Model) : undefined;
	const engine = vehicle !== undefined ? world.get(vehicle, Components.Engine) : undefined;
	const engine_health = engine !== undefined ? world.get(engine, Components.Health) : undefined;
	const fuel = engine !== undefined ? world.get(engine, Components.Fuel) : undefined;
	const transmission = vehicle !== undefined ? world.get(vehicle, Components.Transmission) : undefined;
	const transmission_health = transmission !== undefined ? world.get(transmission, Components.Health) : undefined;
	const delta_time = scheduler.getDeltaTime();

	if (vehicle === undefined) return;
	if (driver_seat_model === undefined) return;
	if (!driver_seat_model.IsA("VehicleSeat")) return;
	// if (engine === undefined) return;
	// if (engine_health === undefined || engine_health <= 0) return;
	// if (fuel === undefined || fuel <= 0) return;
	// if (transmission === undefined) return;
	// if (transmission_health === undefined || transmission_health <= 0) return;

	const left_track_wheel_query = world
		.query(Components.Model)
		.with(Jecs.pair(Jecs.ChildOf, vehicle), Components.TrackWheel, Components.WheelSideLeft);
	const right_track_wheel_query = world
		.query(Components.Model)
		.with(Jecs.pair(Jecs.ChildOf, vehicle), Components.TrackWheel, Components.WheelSideRight);

	const throttle_input = driver_seat_model.ThrottleFloat;
	const throttle = math.clamp(throttle_input, 0, 1);
	const brake = -math.clamp(throttle_input, -1, 0);
	const steer = driver_seat_model.SteerFloat;
	const linear_velocity = driver_seat_model.AssemblyLinearVelocity;
	const gear_ratio = GEAR_RATIOS[selected_gear];
	const total_ratio = gear_ratio * FINAL_DRIVE;

	// Main

	const throttle2 = math.sqrt(throttle_input ** 2 + steer ** 2);

	const left_wheel_parts = get_wheel_parts(left_track_wheel_query);
	const right_wheel_parts = get_wheel_parts(right_track_wheel_query);
	const wheel_parts = [...left_wheel_parts, ...right_wheel_parts];
	const left_wheels = get_wheels(left_wheel_parts);
	const right_wheels = get_wheels(right_wheel_parts);

	// Get Average Wheel Velocity (rad/s)
	let total_angular_velocity = 0;
	for (const part of wheel_parts) {
		// We get the velocity relative to the wheel's own orientation
		const local_angular_velocity = part.CFrame.VectorToObjectSpace(part.AssemblyAngularVelocity);
		total_angular_velocity += math.abs(local_angular_velocity.X); // Assuming X is the rotation axis
	}
	const average_wheel_radians_per_second = total_angular_velocity / (wheel_parts.size() || 1);

	// Calculate Engine RPM
	// if (clutch === 1 || gear_ratio === 0) {
	// 	// Neutral: Engine revs based on throttle minus internal friction
	// 	engine_rpm += (throttle2 * REV_SPEED - engine_rpm * 0.5) * delta_time;
	// } else {
	// 	// In Gear: Engine is locked to wheel speed
	// 	const wheel_rpm = average_wheel_radians_per_second * (60 / (2 * math.pi));
	// 	engine_rpm = wheel_rpm * 2 * total_ratio;
	// }
	// engine_rpm = math.clamp(engine_rpm, IDLE_RPM, MAX_RPM);

	const engagement = 1 - clutch;
	const wheel_rpm = average_wheel_radians_per_second * (60 / (2 * math.pi));
	const locked_rpm = wheel_rpm * 2 * total_ratio;
	const bite_force = math.clamp(engagement * CLUTCH_LOCK_SPEED * delta_time, 0, 1);
	const rev_rpm = throttle2 * REV_SPEED * delta_time * clutch;
	engine_rpm = math.lerp(engine_rpm, locked_rpm, bite_force) + rev_rpm;
	engine_rpm = math.clamp(engine_rpm, IDLE_RPM, MAX_RPM);

	// Automatic gear shifting
	if (shift_cooldown_timer >= SHIFT_COOLDOWN) {
		if (engine_rpm >= UPSHIFT_RPM) upshift();
		else if (engine_rpm <= DOWNSHIFT_RPM && selected_gear > NEUTRAL_INDEX + 1) downshift();
		shift_cooldown_timer = 0;
	}
	shift_cooldown_timer += delta_time;

	// Steering
	let left_input = throttle2 + steer;
	let right_input = throttle2 - steer;
	const max_input = math.max(1, math.abs(left_input), math.abs(right_input));
	left_input = left_input / max_input;
	right_input = right_input / max_input;

	// Drag
	const forward_velocity = driver_seat_model.CFrame.LookVector.Dot(linear_velocity);
	const drag_force = DRAG * forward_velocity ** 2;
	const drag_torque = drag_force * WHEEL_RADIUS;

	// Torque
	const output_torque =
		(math.abs(throttle2 * torque_curve(engine_rpm) * total_ratio * TRANSMISSION_EFFICIENCY) - drag_torque) *
		ARTIFICIAL_TORQUE_MULTIPLIER *
		engagement;

	// Angular velocity
	let target_angular_velocity = 0;
	if (gear_ratio !== 0) {
		target_angular_velocity = (MAX_RPM / math.abs(total_ratio)) * (math.pi / 30);
	}

	// Apply forces to wheels
	apply_forces(left_wheels, brake, left_input, 0.5 * target_angular_velocity, output_torque);
	apply_forces(right_wheels, brake, right_input, 0.5 * target_angular_velocity, output_torque);

	// Debug
	const horse_power = (engine_rpm * torque_curve(engine_rpm)) / 5252;
	print(`${math.round(horse_power / 10) * 10}hp at ${math.round(engine_rpm / 100) * 100}rpm`);
	// print(`${math.round(output_torque / 100) * 100}t at ${math.round(engine_rpm / 100) * 100}rpm`);
	// print(`${math.round(wheel_angular_velocity / 0.1) * 0.1 * 2} / ${math.round(target_angular_velocity / 0.1) * 0.1}`);
	// print(math.round(engine_rpm / 100) * 100);
	// print(left_input, right_input);

	// Input
	if (UserInputService.IsKeyDown(Enum.KeyCode.F)) clutch += 0.5 * delta_time;
	else clutch -= 0.5 * delta_time;
	clutch = math.clamp(clutch, 0, 1);
	// if (clutch === 0 || clutch === 1) warn(clutch);
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
};

export = system_table;
