import { initializeApp, cert } from "firebase-admin";

let serviceAccount;
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (serviceAccountJson) {
  try {
    serviceAccount = JSON.parse(serviceAccountJson);
  } catch (error) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON", {
      cause: error,
    });
  }
} else {
  try {
    ({ default: serviceAccount } = await import("../serviceAccountKey.json", {
      with: { type: "json" },
    }));
  } catch (error) {
    if (error?.code === "ERR_MODULE_NOT_FOUND") {
      throw new Error(
        "Set FIREBASE_SERVICE_ACCOUNT_JSON or provide serviceAccountKey.json",
        { cause: error },
      );
    }

    throw error;
  }
}

const app = initializeApp({
  credential: cert(serviceAccount),
});

export default app;
