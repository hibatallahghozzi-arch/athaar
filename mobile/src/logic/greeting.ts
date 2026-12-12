export type GreetingKey = "login.greetMorning" | "login.greetAfternoon" | "login.greetEvening";
/** Same thresholds as the web: before 12 morning, before 18 afternoon, otherwise evening. */
export function greetingKey(hour: number): GreetingKey {
  return hour < 12 ? "login.greetMorning" : hour < 18 ? "login.greetAfternoon" : "login.greetEvening";
}
