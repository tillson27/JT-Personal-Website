// The AWS SDK ships with the Lambda Node runtime, so nothing is bundled.
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const FAIL_WINDOW_S = 15 * 60;

export function createAwsStore({ table, bucket }) {
  const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
  const s3 = new S3Client({});
  const get = async (pk) =>
    (await db.send(new GetCommand({ TableName: table, Key: { pk }, ConsistentRead: true }))).Item;
  const failKey = (key) => `FAIL#${key}#${Math.floor(Date.now() / 1000 / FAIL_WINDOW_S)}`;
  const set = (id, name, value) =>
    db.send(
      new UpdateCommand({
        TableName: table,
        Key: { pk: `PERSON#${id}` },
        UpdateExpression: "SET #f = :v",
        ConditionExpression: "attribute_exists(pk)",
        ExpressionAttributeNames: { "#f": name },
        ExpressionAttributeValues: { ":v": value },
      }),
    );

  return {
    getPerson: (id) => get(`PERSON#${id}`),
    getConfig: async () => (await get("CONFIG"))?.value ?? {},
    async listPeople() {
      const people = [];
      let ExclusiveStartKey;
      do {
        const page = await db.send(
          new ScanCommand({
            TableName: table,
            FilterExpression: "begins_with(pk, :p)",
            ExpressionAttributeValues: { ":p": "PERSON#" },
            ExclusiveStartKey,
          }),
        );
        people.push(...page.Items);
        ExclusiveStartKey = page.LastEvaluatedKey;
      } while (ExclusiveStartKey);
      return people;
    },
    saveSurvey: (id, survey) => set(id, "survey", survey),
    setHiddenChirps: (id, ids) => set(id, "hiddenChirps", ids),
    setPhotoKey: (id, key) => set(id, "photoKey", key),
    failCount: async (key) => (await get(failKey(key)))?.n ?? 0,
    addFail: (key) =>
      db.send(
        new UpdateCommand({
          TableName: table,
          Key: { pk: failKey(key) },
          UpdateExpression: "ADD n :one SET expires = :e",
          ExpressionAttributeValues: { ":one": 1, ":e": Math.floor(Date.now() / 1000) + 2 * FAIL_WINDOW_S },
        }),
      ),
    putPhoto: (Key, Body) =>
      s3.send(new PutObjectCommand({ Bucket: bucket, Key, Body, ContentType: "image/jpeg" })),
    deletePhoto: (Key) => s3.send(new DeleteObjectCommand({ Bucket: bucket, Key })),
    async getPhoto(Key) {
      try {
        const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key }));
        return Buffer.from(await res.Body.transformToByteArray());
      } catch (err) {
        if (err.name === "NoSuchKey" || err.name === "AccessDenied") return null;
        throw err;
      }
    },
  };
}
