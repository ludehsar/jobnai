// One table for people's data (single-table design). Every item is keyed by who
// it belongs to and what it is, such as pk "USER#<id>", sk "PROFILE#basics".
// Add a global index when a new way of finding items needs one.
export const database = new sst.aws.Dynamo("Database", {
  fields: { pk: "string", sk: "string" },
  primaryIndex: { hashKey: "pk", rangeKey: "sk" },
  transform: {
    // People's profiles can't be typed in again, so production keeps 35 days of restore points
    table: { pointInTimeRecovery: { enabled: $app.stage === "production" } },
  },
});
