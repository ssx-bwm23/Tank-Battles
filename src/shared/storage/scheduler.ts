// Dependencies

import World from "./world";
import * as Planck from "@rbxts/planck";
import PlanckJabby from "@rbxts/planck-jabby";
import * as PlanckRunService from "@rbxts/planck-runservice";

// Main

const scheduler = new Planck.Scheduler(World);
scheduler.addPlugin(new PlanckJabby());
scheduler.addPlugin(new PlanckRunService.Plugin());

export = scheduler;
