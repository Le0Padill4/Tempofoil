/** The id names the whole teaching sequence for this side. */
export type CoursePlan = readonly [id: string, es: string, en: string];
export type WhitePlan = CoursePlan;

type Review = [prompt: string, answer: string, alternative: string, other: string, reason: string];
export type PlanCheck = [es: Review, en: Review];
