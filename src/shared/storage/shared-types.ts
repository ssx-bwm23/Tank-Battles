// Dependencies

import * as Jecs from "@rbxts/jecs";
import * as Planck from "@rbxts/planck";

// Types

export type System = Planck.System<[Jecs.World]>;

export type PositionMoveTool = AlignPosition;
export type OrientationMoveTool = AlignOrientation;

export enum MoveMode {
	Transform,
	Velocity,
}

export type VehicleType = "Panzer4H" | "Panzer4H_S";
