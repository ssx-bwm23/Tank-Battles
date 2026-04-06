// Dependencies

import * as PlanckRunService from "planck-runservice";
import * as Jecs from "@rbxts/jecs";
import { System } from "shared/storage/shared-types";
import Components from "../../storage/components";
import { Workspace } from "@rbxts/services";
import world from "shared/storage/world";
import { PriorityQueue } from "shared/scripts/classes/priority-queue";

// Variables

const current_camera = Workspace.CurrentCamera;
const camera_query = world.query(Components.Priority).with(Components.Camera, Components.Enabled).cached();

// Functions

function get_cameras_by_priority() {
	// const priority_queue = new PriorityQueue<Jecs.Entity>();

	// for (const [camera, priority] of camera_query) {
	// 	priority_queue.push(camera, priority);
	// }

	// return priority_queue;

	const cameras = [];

	for (const [camera, priority] of camera_query) {
		cameras.push({ camera: camera, priority: priority });
	}

	return cameras.sort((a, b) => a.priority > b.priority);
}

function get_camera_component<T>(
	component: Jecs.Entity<T>,
	cameras: { camera: Jecs.Entity; priority: number }[],
): T | undefined {
	const active_camera = cameras[0].camera;
	let value = world.get(active_camera, component);

	if (value === undefined && world.has(active_camera, Jecs.pair(Components.Sink, component))) {
		let i = 1;

		while (value === undefined && cameras[i] !== undefined) {
			const camera = cameras[i].camera;
			value = world.get(camera, component);
			i++;
		}
	}

	return value;
}

// System

function system(world: Jecs.World) {
	const cameras = get_cameras_by_priority();
	if (current_camera === undefined) return;

	const transform = get_camera_component(Components.Transform, cameras);
	const fov = get_camera_component(Components.FOV, cameras);
	const camera_type = get_camera_component(Components.CameraType, cameras);

	if (transform !== undefined) current_camera.CFrame = transform;
	if (fov !== undefined) current_camera.FieldOfView = fov;
	if (camera_type !== undefined) current_camera.CameraType = camera_type;
}

// Export

const system_table: System = {
	name: script.Name,
	system: system,
	phase: PlanckRunService.Phases.PreRender,
};

export = system_table;
