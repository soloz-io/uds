/** How a measured value is shown: a number, an amount in one currency, a share of a whole, or a length of time. */
export type ValueFormat =
  | { kind: "number" }
  | { kind: "currency"; code: string }
  | { kind: "percent" }
  | { kind: "duration" };
